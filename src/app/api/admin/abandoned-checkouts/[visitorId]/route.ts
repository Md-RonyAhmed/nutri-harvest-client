import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';
import { updateAbandonedCheckoutStatus } from '@/lib/services/storefront-analytics';

const UUID_PATTERN = /^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ visitorId: string }> }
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
    const { visitorId } = await context.params;
    if (!UUID_PATTERN.test(visitorId)) {
      return NextResponse.json({ error: 'Invalid visitor session.' }, { status: 400 });
    }
    await updateAbandonedCheckoutStatus(visitorId, 'contacted');
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(
      'PATCH /api/admin/abandoned-checkouts error:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return NextResponse.json({ error: 'Could not update follow-up status.' }, { status: 500 });
  }
}
