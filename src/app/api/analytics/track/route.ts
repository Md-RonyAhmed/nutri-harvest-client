import { NextRequest, NextResponse } from 'next/server';
import {
  recordStorefrontAnalyticsEvent,
  STOREFRONT_ANALYTICS_EVENTS,
  StorefrontAnalyticsEvent,
} from '@/lib/services/storefront-analytics';

const UUID_PATTERN = /^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > 1024) {
    return NextResponse.json({ error: 'Analytics event is too large.' }, { status: 413 });
  }

  try {
    const rawBody = await request.text();
    if (rawBody.length > 1024) {
      return NextResponse.json({ error: 'Analytics event is too large.' }, { status: 413 });
    }

    const body: unknown = JSON.parse(rawBody);
    if (typeof body !== 'object' || body === null) {
      return NextResponse.json({ error: 'Invalid analytics event.' }, { status: 400 });
    }

    const { eventId, visitorId, eventType } = body as Record<string, unknown>;
    const allowedFields = new Set(['eventId', 'visitorId', 'eventType']);
    if (
      Object.keys(body).some((key) => !allowedFields.has(key)) ||
      typeof eventId !== 'string' ||
      !UUID_PATTERN.test(eventId) ||
      typeof visitorId !== 'string' ||
      !UUID_PATTERN.test(visitorId) ||
      typeof eventType !== 'string' ||
      !STOREFRONT_ANALYTICS_EVENTS.includes(eventType as StorefrontAnalyticsEvent)
    ) {
      return NextResponse.json({ error: 'Invalid analytics event.' }, { status: 400 });
    }

    const recorded = await recordStorefrontAnalyticsEvent({
      eventId,
      visitorId,
      eventType: eventType as StorefrontAnalyticsEvent,
    });

    return NextResponse.json({ ok: true, duplicate: !recorded });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid analytics event.' }, { status: 400 });
    }
    console.error(
      'POST /api/analytics/track error:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return NextResponse.json({ error: 'Could not record analytics event.' }, { status: 503 });
  }
}
