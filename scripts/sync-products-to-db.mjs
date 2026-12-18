import fs from 'node:fs';
import path from 'node:path';
import { MongoClient } from 'mongodb';

const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i > -1 && !process.env[t.slice(0, i).trim()]) {
      process.env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
    }
  }
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.log('MONGODB_URI not set, skipping DB sync.');
  process.exit(0);
}

const cloudName = (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME || '').trim();
function toCdnUrl(localPath) {
  if (!localPath || !cloudName || !localPath.startsWith('/images/products/')) return localPath;
  const cleanNoExt = localPath.replace(/^\/+/, '').replace(/\.[^.]+$/, '');
  return `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto/nutriharvest/${cleanNoExt}`;
}

// Parse PRODUCTS array via tsx or simple esbuild/ts compile? Let's compile products.ts using typescript API
const ts = await import('typescript');
const tsSource = fs.readFileSync(path.resolve(process.cwd(), 'src/data/products.ts'), 'utf8');
const jsOutput = ts.transpileModule(tsSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;

const tmpFile = path.resolve(process.cwd(), 'scripts/.tmp-products.mjs');
fs.writeFileSync(tmpFile, jsOutput, 'utf8');
const { PRODUCTS } = await import(tmpFile);
fs.unlinkSync(tmpFile);

const client = new MongoClient(uri);
await client.connect();
const db = client.db(process.env.MONGODB_DB_NAME || 'nutriharvest');
const col = db.collection('products');

const now = new Date().toISOString();
for (let idx = 0; idx < PRODUCTS.length; idx++) {
  const p = PRODUCTS[idx];
  const doc = {
    ...p,
    image: toCdnUrl(p.image),
    secondaryImage: toCdnUrl(p.secondaryImage),
    stockQuantity: p.stockQuantity ?? 50,
    isActive: p.isActive ?? true,
    displayOrder: p.displayOrder ?? idx + 1,
    updatedAt: now,
  };
  await col.updateOne(
    { id: p.id },
    { $set: doc, $setOnInsert: { createdAt: now } },
    { upsert: true }
  );
}

const total = await col.countDocuments({});
await client.close();
console.log(`Synced ${PRODUCTS.length} products to MongoDB (total in DB: ${total}).`);
