import { NextResponse } from 'next/server';
import { getActiveCategories } from '@/lib/services/products';

export async function GET() {
  try {
    const categories = await getActiveCategories();
    return NextResponse.json({ categories });
  } catch (error) {
    console.error('GET /api/categories error:', error instanceof Error ? error.message : 'Unknown');
    return NextResponse.json({ error: 'ক্যাটাগরি লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
