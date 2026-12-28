import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { getDb, isDatabaseConfigured } from '@/lib/db';
import { emitRealtimeEvent } from '@/lib/realtime';
import { Product } from '@/types/product';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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
    const { id } = await context.params;
    const body = await request.json();
    const db = await getDb();
    const productsCol = db.collection<Product>('products');

    const existing = await productsCol.findOne({ id });
    if (!existing) {
      return NextResponse.json({ error: 'পণ্য পাওয়া যায়নি।' }, { status: 404 });
    }

    const now = new Date().toISOString();
    const updates: Partial<Product> = { updatedAt: now };

    const stringFields = [
      'nameBn',
      'nameEn',
      'slug',
      'category',
      'shortDescBn',
      'longDescBn',
      'badgeBn',
      'image',
      'secondaryImage',
      'cloudinaryPublicId',
      'secondaryCloudinaryPublicId',
      'weightOrQuantity',
      'ingredientsBn',
      'storageBn',
      'sku',
    ] as const;

    for (const field of stringFields) {
      if (field in body) {
        (updates as Record<string, unknown>)[field] = body[field]
          ? String(body[field]).trim()
          : undefined;
      }
    }

    if (typeof body.isActive === 'boolean') updates.isActive = body.isActive;
    if (typeof body.isFeatured === 'boolean') updates.isFeatured = body.isFeatured;
    if (typeof body.isCombo === 'boolean') updates.isCombo = body.isCombo;
    if (typeof body.freeGoldenSpoon === 'boolean') updates.freeGoldenSpoon = body.freeGoldenSpoon;
    if (Number.isFinite(Number(body.stockQuantity))) updates.stockQuantity = Number(body.stockQuantity);
    if (Number.isFinite(Number(body.displayOrder))) updates.displayOrder = Number(body.displayOrder);
    if (Array.isArray(body.highlightsBn)) {
      updates.highlightsBn = body.highlightsBn.map((h: unknown) => String(h).trim()).filter(Boolean);
    }
    if (Array.isArray(body.comboItemsBn)) {
      updates.comboItemsBn = body.comboItemsBn.map((c: unknown) => String(c).trim()).filter(Boolean);
    }
    if (Array.isArray(body.variants) && body.variants.length > 0) {
      updates.variants = body.variants.map((v: Record<string, unknown>, idx: number) => ({
        id: String(v.id || `${id}-v${idx + 1}`),
        label: String(v.label || 'Standard'),
        price: v.price !== null && v.price !== undefined && v.price !== '' ? Number(v.price) : null,
        regularPrice:
          v.regularPrice !== null && v.regularPrice !== undefined && v.regularPrice !== ''
            ? Number(v.regularPrice)
            : null,
      }));
    }

    await productsCol.updateOne({ id }, { $set: updates });
    revalidateTag('catalog-products', { expire: 0 });
    await db.collection('auditLogs').insertOne({
      type: 'PRODUCT_UPDATE',
      productId: id,
      actor: admin.email,
      createdAt: now,
    });

    const updated = await productsCol.findOne({ id });
    if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const copy = { ...updated } as unknown as Record<string, unknown>;
    delete copy._id;

    await emitRealtimeEvent('product:updated', { id, slug: updated.slug });

    return NextResponse.json({ product: copy });
  } catch (error) {
    console.error('PATCH /api/admin/products error:', error instanceof Error ? error.message : 'Unknown');
    return NextResponse.json({ error: 'পণ্য আপডেট করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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
    const { id } = await context.params;
    const db = await getDb();
    const res = await db.collection<Product>('products').deleteOne({ id });
    if (res.deletedCount === 0) {
      return NextResponse.json({ error: 'পণ্য পাওয়া যায়নি।' }, { status: 404 });
    }
    revalidateTag('catalog-products', { expire: 0 });
    await db.collection('auditLogs').insertOne({
      type: 'PRODUCT_DELETE',
      productId: id,
      actor: admin.email,
      createdAt: new Date().toISOString(),
    });
    await emitRealtimeEvent('product:deleted', { id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/admin/products error:', error instanceof Error ? error.message : 'Unknown');
    return NextResponse.json({ error: 'পণ্য মুছতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
