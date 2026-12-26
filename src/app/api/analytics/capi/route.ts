import { NextRequest, NextResponse } from 'next/server';
import { sendMetaCapiEvent } from '@/lib/meta-capi';

const ALLOWED_EVENTS = new Set(['ViewContent', 'AddToCart', 'InitiateCheckout', 'Contact']);
const ALLOWED_CUSTOM_DATA_KEYS = new Set([
  'content_ids',
  'content_name',
  'content_category',
  'content_type',
  'currency',
  'num_items',
  'value',
]);

function sanitizeCustomData(value: unknown): Record<string, unknown> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const result: Record<string, unknown> = {};

  for (const [key, item] of Object.entries(value)) {
    if (!ALLOWED_CUSTOM_DATA_KEYS.has(key)) continue;
    if (key === 'content_ids' && Array.isArray(item)) {
      result[key] = item
        .filter((id): id is string => typeof id === 'string')
        .slice(0, 50)
        .map((id) => id.slice(0, 120));
    } else if (typeof item === 'string') {
      result[key] = item.slice(0, 200);
    } else if (typeof item === 'number' && Number.isFinite(item)) {
      result[key] = item;
    }
  }

  return result;
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    if (rawBody.length > 8192) {
      return NextResponse.json({ ok: false }, { status: 413 });
    }
    const body: unknown = JSON.parse(rawBody);
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const payload = body as Record<string, unknown>;
    const eventName = String(payload.eventName ?? '');
    const eventId = String(payload.eventId ?? '');

    if (!ALLOWED_EVENTS.has(eventName) || !/^[\w.-]{1,100}$/.test(eventId)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    let eventSourceUrl: string | undefined;
    if (typeof payload.eventSourceUrl === 'string') {
      try {
        const source = new URL(payload.eventSourceUrl);
        if (
          (source.protocol === 'http:' || source.protocol === 'https:') &&
          source.origin === request.nextUrl.origin
        ) {
          eventSourceUrl = source.toString();
        }
      } catch {
        // Ignore malformed source URLs.
      }
    }

    const clientIpAddress =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      undefined;
    const clientUserAgent = request.headers.get('user-agent') || undefined;

    const result = await sendMetaCapiEvent({
      eventName: eventName as 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Contact',
      eventId,
      eventSourceUrl,
      userData: {
        clientIpAddress,
        clientUserAgent,
      },
      customData: sanitizeCustomData(payload.customData),
    });

    if (!result.ok) {
      console.error('Meta CAPI event delivery failed:', {
        eventName,
        eventId,
        error: result.error,
      });
    }

    return NextResponse.json(
      { ok: result.ok, eventId },
      { status: result.ok ? 200 : 502 }
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
