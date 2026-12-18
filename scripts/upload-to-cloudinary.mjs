import fs from 'node:fs';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { MongoClient } from 'mongodb';

const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
  console.error('Missing CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, or CLOUDINARY_API_SECRET in .env.local');
  process.exit(1);
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
  secure: true,
});

const productsDir = path.resolve(process.cwd(), 'public/images/products');
const files = fs.readdirSync(productsDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));

const uploadedMap = new Map();

for (const file of files) {
  const filePath = path.join(productsDir, file);
  const publicId = `nutriharvest/images/products/${path.parse(file).name}`;
  console.log(`Uploading ${file} -> ${publicId}...`);
  const res = await cloudinary.uploader.upload(filePath, {
    public_id: publicId,
    overwrite: true,
    resource_type: 'image',
  });
  uploadedMap.set(`/images/products/${file}`, {
    url: res.secure_url,
    publicId: res.public_id,
  });
}

if (process.env.MONGODB_URI) {
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB_NAME || 'nutriharvest');
  const col = db.collection('products');
  const docs = await col.find({}).toArray();
  for (const doc of docs) {
    const updates = {};
    if (doc.image && uploadedMap.has(doc.image)) {
      const m = uploadedMap.get(doc.image);
      updates.image = m.url;
      updates.cloudinaryPublicId = m.publicId;
    }
    if (doc.secondaryImage && uploadedMap.has(doc.secondaryImage)) {
      const m = uploadedMap.get(doc.secondaryImage);
      updates.secondaryImage = m.url;
      updates.secondaryCloudinaryPublicId = m.publicId;
    }
    if (Object.keys(updates).length > 0) {
      updates.updatedAt = new Date().toISOString();
      await col.updateOne({ _id: doc._id }, { $set: updates });
    }
  }
  await client.close();
  console.log('Updated MongoDB products collection with Cloudinary URLs.');
}

console.log(`Done! Uploaded ${uploadedMap.size} images.`);
