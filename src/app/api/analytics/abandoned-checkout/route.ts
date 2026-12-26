import { NextRequest, NextResponse } from 'next/server';
import { normalizeBdPhone } from '@/lib/order';
import {
  clearAbandonedCheckoutContact,
  saveAbandonedCheckout,
  updateAbandonedCheckoutStatus,
} from '@/lib/services/storefront-analytics';

const UUID_PATTERN = /^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
const PHONE_PATTERN = /^01[3-9]\d{8}$/;

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: 'Request origin is not allowed.' }, { status: 403 });
  }

  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > 2048) {
    return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
  }

  try {
    const rawBody = await request.text();
    if (rawBody.length > 2048) {
      return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
    }

    const body: unknown = JSON.parse(rawBody);
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }

    const data = body as Record<string, unknown>;
    const action = data.action;
    const visitorId = data.visitorId;
    if (typeof visitorId !== 'string' || !UUID_PATTERN.test(visitorId)) {
      return NextResponse.json({ error: 'Invalid visitor session.' }, { status: 400 });
    }

    if (action === 'submitted') {
      if (Object.keys(data).some((key) => !['action', 'visitorId'].includes(key))) {
        return NextResponse.json({ error: 'Invalid request fields.' }, { status: 400 });
      }
      await updateAbandonedCheckoutStatus(visitorId, 'submitted');
      return NextResponse.json({ ok: true });
    }

    if (action === 'clear') {
      if (Object.keys(data).some((key) => !['action', 'visitorId'].includes(key))) {
        return NextResponse.json({ error: 'Invalid request fields.' }, { status: 400 });
      }
      await clearAbandonedCheckoutContact(visitorId);
      return NextResponse.json({ ok: true });
    }

    if (
      action !== 'capture' ||
      Object.keys(data).some(
        (key) => !['action', 'visitorId', 'customerName', 'phone', 'gaClientId', 'gaSessionId'].includes(key)
      ) ||
      typeof data.customerName !== 'string' ||
      data.customerName.trim().length < 2 ||
      data.customerName.trim().length > 120 ||
      typeof data.phone !== 'string' ||
      !PHONE_PATTERN.test(normalizeBdPhone(data.phone))
    ) {
      return NextResponse.json({ error: 'A valid name and phone number are required.' }, { status: 400 });
    }

    await saveAbandonedCheckout({
      visitorId,
      customerName: data.customerName,
      phone: data.phone,
      gaClientId:
        typeof data.gaClientId === 'string' &&
        data.gaClientId.length <= 128 &&
        /^\d+\.\d+$/.test(data.gaClientId)
          ? data.gaClientId
          : undefined,
      gaSessionId:
        typeof data.gaSessionId === 'number' &&
        Number.isSafeInteger(data.gaSessionId) &&
        data.gaSessionId > 0
          ? data.gaSessionId
          : undefined,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }
    console.error(
      'POST /api/analytics/abandoned-checkout error:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return NextResponse.json({ error: 'Could not save follow-up details.' }, { status: 503 });
  }
}
