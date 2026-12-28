import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { getDb, isDatabaseConfigured } from '@/lib/db';
import { emitRealtimeEvent } from '@/lib/realtime';
import { getAllProductsAdmin, seedCatalogIfEmpty } from '@/lib/services/products';
import { Product } from '@/types/product';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const products = await getAllProductsAdmin();
    return NextResponse.json({ products });
  } catch (error) {
    console.error('GET /api/admin/products error:', error instanceof Error ? error.message : 'Unknown');
    return NextResponse.json({ error: 'পণ্য তালিকা লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let admin;
  try {
    admin = await requireAdmin();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  try {
    await seedCatalogIfEmpty();
    const body = await request.json();

    const nameBn = String(body.nameBn ?? '').trim();
    const nameEn = String(body.nameEn ?? '').trim();
    const slug = slugify(String(body.slug || nameEn || crypto.randomBytes(4).toString('hex')));
    const category = String(body.category ?? 'nuts').trim();

    if (!nameBn || !nameEn || !slug) {
      return NextResponse.json(
        { error: 'পণ্যের বাংলা নাম, ইংরেজি নাম এবং স্লাগ আবশ্যক।' },
        { status: 400 }
      );
    }

    const variants = Array.isArray(body.variants) && body.variants.length > 0
      ? body.variants.map((v: Record<string, unknown>, idx: number) => ({
          id: String(v.id || `${slug}-v${idx + 1}`),
          label: String(v.label || 'Standard'),
          price: v.price !== null && v.price !== undefined && v.price !== '' ? Number(v.price) : null,
          regularPrice:
            v.regularPrice !== null && v.regularPrice !== undefined && v.regularPrice !== ''
              ? Number(v.regularPrice)
              : null,
        }))
      : [{ id: `${slug}-std`, label: 'Standard', price: null, regularPrice: null }];

    const now = new Date().toISOString();
    const newProduct: Product = {
      id: String(body.id || slug),
      slug,
      nameBn,
      nameEn,
      category,
      shortDescBn: String(body.shortDescBn ?? '').trim(),
      longDescBn: String(body.longDescBn ?? '').trim(),
      highlightsBn: Array.isArray(body.highlightsBn)
        ? body.highlightsBn.map((h: unknown) => String(h).trim()).filter(Boolean)
        : [],
      badgeBn: body.badgeBn ? String(body.badgeBn).trim() : undefined,
      image: body.image ? String(body.image).trim() : undefined,
      secondaryImage: body.secondaryImage ? String(body.secondaryImage).trim() : undefined,
      cloudinaryPublicId: body.cloudinaryPublicId ? String(body.cloudinaryPublicId).trim() : undefined,
      secondaryCloudinaryPublicId: body.secondaryCloudinaryPublicId
        ? String(body.secondaryCloudinaryPublicId).trim()
        : undefined,
      weightOrQuantity: body.weightOrQuantity ? String(body.weightOrQuantity).trim() : undefined,
      ingredientsBn: body.ingredientsBn ? String(body.ingredientsBn).trim() : undefined,
      storageBn: body.storageBn ? String(body.storageBn).trim() : undefined,
      sku: body.sku ? String(body.sku).trim() : undefined,
      stockQuantity: Number.isFinite(Number(body.stockQuantity)) ? Number(body.stockQuantity) : 50,
      isActive: body.isActive !== false,
      displayOrder: Number.isFinite(Number(body.displayOrder)) ? Number(body.displayOrder) : 10,
      isFeatured: Boolean(body.isFeatured),
      isCombo: Boolean(body.isCombo),
      freeGoldenSpoon: Boolean(body.freeGoldenSpoon),
      comboItemsBn: Array.isArray(body.comboItemsBn)
        ? body.comboItemsBn.map((c: unknown) => String(c).trim()).filter(Boolean)
        : undefined,
      variants,
      createdAt: now,
      updatedAt: now,
    };

    const db = await getDb();
    const existing = await db.collection<Product>('products').findOne({
      $or: [{ slug: newProduct.slug }, { id: newProduct.id }],
    });
    if (existing) {
      return NextResponse.json({ error: 'এই স্লাগ বা আইডি দিয়ে ইতিমধ্যে একটি পণ্য রয়েছে।' }, { status: 409 });
    }

    await db.collection<Product>('products').insertOne(newProduct);
    revalidateTag('catalog-products', { expire: 0 });
    await db.collection('auditLogs').insertOne({
      type: 'PRODUCT_CREATE',
      productId: newProduct.id,
      actor: admin.email,
      createdAt: now,
    });

    await emitRealtimeEvent('product:created', {
      id: newProduct.id,
      slug: newProduct.slug,
      nameBn: newProduct.nameBn,
    });

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/products error:', error instanceof Error ? error.message : 'Unknown');
    return NextResponse.json({ error: 'পণ্য তৈরি করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
