import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';
import {
  recordAbandonedCheckoutOutcome,
  updateAbandonedCheckoutStatus,
} from '@/lib/services/storefront-analytics';
import type { AbandonedCheckoutOutcome } from '@/lib/services/storefront-analytics';

const UUID_PATTERN = /^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

export async function PATCH(
  request: Request,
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

    let outcome: AbandonedCheckoutOutcome | undefined;
    if (Number(request.headers.get('content-length') || 0) > 256) {
      return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
    }
    const rawBody = await request.text();
    if (rawBody) {
      if (rawBody.length > 256) {
        return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
      }
      const body: unknown = JSON.parse(rawBody);
      if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
      }
      const value = (body as Record<string, unknown>).outcome;
      if (value !== 'no_answer' && value !== 'call_later' && value !== 'declined') {
        return NextResponse.json({ error: 'Invalid follow-up outcome.' }, { status: 400 });
      }
      outcome = value;
    }

    if (outcome) {
      const updated = await recordAbandonedCheckoutOutcome(visitorId, outcome);
      if (!updated) {
        return NextResponse.json({ error: 'This follow-up is no longer active.' }, { status: 409 });
      }
      return NextResponse.json({ ok: true, outcome });
    }

    await updateAbandonedCheckoutStatus(visitorId, 'contacted');
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }
    console.error(
      'PATCH /api/admin/abandoned-checkouts error:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return NextResponse.json({ error: 'Could not update follow-up status.' }, { status: 500 });
  }
}
