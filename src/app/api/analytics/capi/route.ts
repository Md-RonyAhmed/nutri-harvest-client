import { NextRequest, NextResponse } from 'next/server';
import { sendMetaCapiEvent } from '@/lib/meta-capi';

const ALLOWED_EVENTS = new Set(['ViewContent', 'AddToCart', 'InitiateCheckout', 'Contact']);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const eventName = String(body.eventName ?? '');
    const eventId = String(body.eventId ?? '');

    if (!ALLOWED_EVENTS.has(eventName) || !eventId) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const clientIpAddress =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      undefined;
    const clientUserAgent = request.headers.get('user-agent') || undefined;

    await sendMetaCapiEvent({
      eventName: eventName as 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Contact',
      eventId,
      eventSourceUrl: body.eventSourceUrl ? String(body.eventSourceUrl) : undefined,
      userData: {
        clientIpAddress,
        clientUserAgent,
      },
      customData: body.customData && typeof body.customData === 'object' ? body.customData : undefined,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
