import { connection, NextRequest, NextResponse } from 'next/server';
import { getActiveProducts } from '@/lib/services/products';

export async function GET(request: NextRequest) {
  await connection();

  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get('q') || '').trim().toLowerCase();
    const category = (searchParams.get('category') || 'all').trim();
    const comboOnly = searchParams.get('combo') === 'true';
    const sort = (searchParams.get('sort') || 'featured').trim();

    let products = await getActiveProducts();

    if (comboOnly) {
      products = products.filter((p) => p.isCombo);
    } else if (category && category !== 'all') {
      products = products.filter((p) => p.category === category);
    }

    if (q) {
      products = products.filter(
        (p) =>
          p.nameBn.toLowerCase().includes(q) ||
          p.nameEn.toLowerCase().includes(q) ||
          p.shortDescBn.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (sort === 'price-asc') {
      products.sort((a, b) => (a.variants[0]?.price ?? 999999) - (b.variants[0]?.price ?? 999999));
    } else if (sort === 'price-desc') {
      products.sort((a, b) => (b.variants[0]?.price ?? 0) - (a.variants[0]?.price ?? 0));
    } else if (sort === 'newest') {
      products.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
    }

    return NextResponse.json({ products });
  } catch (error) {
    console.error('GET /api/products error:', error instanceof Error ? error.message : 'Unknown');
    return NextResponse.json({ error: 'পণ্য লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
