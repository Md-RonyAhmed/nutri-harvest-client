import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { getDb, isDatabaseConfigured } from '@/lib/db';
import { emitRealtimeEvent } from '@/lib/realtime';
import { getAllCategoriesAdmin, seedCatalogIfEmpty } from '@/lib/services/products';
import { CategoryDoc } from '@/types/product';

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const categories = await getAllCategoriesAdmin();
    return NextResponse.json({ categories });
  } catch (error) {
    console.error('GET /api/admin/categories error:', error instanceof Error ? error.message : 'Unknown');
    return NextResponse.json({ error: 'ক্যাটাগরি লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  try {
    await seedCatalogIfEmpty();
    const body = await request.json();
    const labelBn = String(body.labelBn ?? '').trim();
    const labelEn = String(body.labelEn ?? '').trim();
    const slug = String(body.slug || labelEn || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');

    if (!labelBn || !slug) {
      return NextResponse.json({ error: 'ক্যাটাগরির নাম ও স্লাগ দিন।' }, { status: 400 });
    }

    const db = await getDb();
    const existing = await db.collection<CategoryDoc>('categories').findOne({ slug });
    if (existing) {
      return NextResponse.json({ error: 'এই স্লাগ দিয়ে ক্যাটাগরি ইতিমধ্যে আছে।' }, { status: 409 });
    }

    const doc: CategoryDoc = {
      id: slug,
      slug,
      labelBn,
      labelEn: labelEn || undefined,
      displayOrder: Number.isFinite(Number(body.displayOrder)) ? Number(body.displayOrder) : 10,
      isActive: true,
    };

    await db.collection<CategoryDoc>('categories').insertOne(doc);
    revalidateTag('catalog-categories', { expire: 0 });
    await emitRealtimeEvent('category:updated', { slug: doc.slug });
    return NextResponse.json({ category: doc }, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/categories error:', error instanceof Error ? error.message : 'Unknown');
    return NextResponse.json({ error: 'ক্যাটাগরি তৈরি করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
