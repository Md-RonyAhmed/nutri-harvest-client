import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { getDb, isDatabaseConfigured } from '@/lib/db';
import { emitRealtimeEvent } from '@/lib/realtime';
import { CategoryDoc } from '@/types/product';

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  try {
    const { id } = await context.params;
    const db = await getDb();
    const res = await db.collection<CategoryDoc>('categories').deleteOne({ id });
    if (res.deletedCount === 0) {
      return NextResponse.json({ error: 'ক্যাটাগরি পাওয়া যায়নি।' }, { status: 404 });
    }
    revalidateTag('catalog-categories', { expire: 0 });
    await emitRealtimeEvent('category:updated', { id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/admin/categories error:', error instanceof Error ? error.message : 'Unknown');
    return NextResponse.json({ error: 'ক্যাটাগরি মুছতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
