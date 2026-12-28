import { PRODUCT_CATEGORIES, PRODUCTS } from '@/data/products';
import { cacheLife, cacheTag } from 'next/cache';
import { getDb, isDatabaseConfigured } from '@/lib/db';
import { CategoryDoc, Product } from '@/types/product';

const DEFAULT_CATEGORIES: CategoryDoc[] = PRODUCT_CATEGORIES.filter((c) => c.id !== 'all').map(
  (c, index) => ({
    id: c.id,
    slug: c.id,
    labelBn: c.labelBn,
    displayOrder: index + 1,
    isActive: true,
  })
);

// Ensure combo category is also present for admin management
const INITIAL_CATEGORIES: CategoryDoc[] = [
  { id: 'combo', slug: 'combo', labelBn: 'কম্বো প্যাক', labelEn: 'Combo Packs', displayOrder: 0, isActive: true },
  ...DEFAULT_CATEGORIES,
];

function stripMongoId<T extends Record<string, unknown>>(doc: T): Omit<T, '_id'> {
  const copy = { ...doc };
  delete copy._id;
  return copy;
}

export async function seedCatalogIfEmpty(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const db = await getDb();

  const productsCol = db.collection<Product>('products');
  const existingProducts = await productsCol.estimatedDocumentCount();
  if (existingProducts === 0) {
    const seededAt = '2026-12-18T00:00:00.000Z';
    const docs: Product[] = PRODUCTS.map((p, index) => ({
      ...p,
      stockQuantity: p.stockQuantity ?? 50,
      isActive: p.isActive ?? true,
      displayOrder: p.displayOrder ?? index + 1,
      createdAt: seededAt,
      updatedAt: seededAt,
    }));
    await productsCol.insertMany(docs);
  }

  const categoriesCol = db.collection<CategoryDoc>('categories');
  const existingCategories = await categoriesCol.estimatedDocumentCount();
  if (existingCategories === 0) {
    await categoriesCol.insertMany(INITIAL_CATEGORIES);
  }
}

export async function getActiveProducts(): Promise<Product[]> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag('catalog-products');
  if (!isDatabaseConfigured()) {
    return PRODUCTS.map((p, idx) => ({
      ...p,
      stockQuantity: p.stockQuantity ?? 50,
      isActive: p.isActive ?? true,
      displayOrder: p.displayOrder ?? idx + 1,
    }));
  }

  await seedCatalogIfEmpty();
  const db = await getDb();
  const docs = await db
    .collection<Product>('products')
    .find({ isActive: { $ne: false } })
    .sort({ isCombo: -1, isFeatured: -1, displayOrder: 1, createdAt: -1 })
    .toArray();

  return docs.map((d) => stripMongoId(d as unknown as Record<string, unknown>) as unknown as Product);
}

export async function getAllProductsAdmin(): Promise<Product[]> {
  if (!isDatabaseConfigured()) {
    return PRODUCTS;
  }
  await seedCatalogIfEmpty();
  const db = await getDb();
  const docs = await db
    .collection<Product>('products')
    .find({})
    .sort({ isCombo: -1, displayOrder: 1, createdAt: -1 })
    .toArray();

  return docs.map((d) => stripMongoId(d as unknown as Record<string, unknown>) as unknown as Product);
}

export async function getProductBySlugFromDb(slug: string): Promise<Product | null> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag('catalog-products', `catalog-product-${slug}`);
  if (!isDatabaseConfigured()) {
    return PRODUCTS.find((p) => p.slug === slug) ?? null;
  }
  await seedCatalogIfEmpty();
  const db = await getDb();
  const doc = await db.collection<Product>('products').findOne({ slug, isActive: { $ne: false } });
  if (!doc) return null;
  return stripMongoId(doc as unknown as Record<string, unknown>) as unknown as Product;
}

export async function getActiveCategories(): Promise<CategoryDoc[]> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag('catalog-categories');
  if (!isDatabaseConfigured()) {
    return INITIAL_CATEGORIES;
  }
  await seedCatalogIfEmpty();
  const db = await getDb();
  const docs = await db
    .collection<CategoryDoc>('categories')
    .find({ isActive: { $ne: false } })
    .sort({ displayOrder: 1 })
    .toArray();

  return docs.map((d) => stripMongoId(d as unknown as Record<string, unknown>) as unknown as CategoryDoc);
}

export async function getAllCategoriesAdmin(): Promise<CategoryDoc[]> {
  if (!isDatabaseConfigured()) {
    return INITIAL_CATEGORIES;
  }
  await seedCatalogIfEmpty();
  const db = await getDb();
  const docs = await db
    .collection<CategoryDoc>('categories')
    .find({})
    .sort({ displayOrder: 1 })
    .toArray();

  return docs.map((d) => stripMongoId(d as unknown as Record<string, unknown>) as unknown as CategoryDoc);
}
