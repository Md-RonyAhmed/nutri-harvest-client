import { Db, MongoClient } from 'mongodb';

const globalForMongo = globalThis as unknown as {
  _mongoClientPromise?: Promise<MongoClient>;
  _mongoIndexesEnsured?: boolean;
};

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

export async function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error('MONGODB_URI is not configured.');
  }

  if (!globalForMongo._mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 8000,
    });
    globalForMongo._mongoClientPromise = client.connect().catch((err) => {
      globalForMongo._mongoClientPromise = undefined;
      throw err;
    });
  }

  return globalForMongo._mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  const dbName = process.env.MONGODB_DB_NAME?.trim() || 'nutriharvest';
  const db = client.db(dbName);

  if (!globalForMongo._mongoIndexesEnsured) {
    globalForMongo._mongoIndexesEnsured = true;
    await ensureIndexes(db).catch((err) => {
      globalForMongo._mongoIndexesEnsured = false;
      console.error('Failed to ensure MongoDB indexes:', err instanceof Error ? err.message : 'Unknown');
    });
  }

  return db;
}

async function ensureIndexes(db: Db): Promise<void> {
  await Promise.all([
    db.collection('products').createIndex({ slug: 1 }, { unique: true }),
    db.collection('products').createIndex({ id: 1 }, { unique: true }),
    db.collection('products').createIndex({ isActive: 1, isCombo: -1, displayOrder: 1 }),
    db.collection('categories').createIndex({ slug: 1 }, { unique: true }),
    db.collection('orders').createIndex({ orderId: 1 }, { unique: true }),
    db.collection('orders').createIndex({ idempotencyKey: 1 }, { unique: true, sparse: true }),
    db.collection('orders').createIndex({ phone: 1, createdAt: -1 }),
    db.collection('orders').createIndex({ orderStatus: 1, createdAt: -1 }),
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('auditLogs').createIndex({ createdAt: -1 }),
    db.collection('storefrontAnalytics').createIndex({ eventId: 1 }, { unique: true }),
    db.collection('storefrontAnalytics').createIndex(
      { expiresAt: 1 },
      { expireAfterSeconds: 0 }
    ),
    db.collection('storefrontAnalytics').createIndex({ createdAt: 1, visitorId: 1 }),
    db.collection('abandonedCheckouts').createIndex({ visitorId: 1 }, { unique: true }),
    db.collection('abandonedCheckouts').createIndex(
      { expiresAt: 1 },
      { expireAfterSeconds: 0 }
    ),
    db.collection('abandonedCheckouts').createIndex({ status: 1, updatedAt: -1 }),
  ]);
}
