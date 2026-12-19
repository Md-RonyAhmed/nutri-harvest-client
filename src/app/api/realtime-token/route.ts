import { connection, NextResponse } from 'next/server';
import { signRealtimeToken } from '@/lib/realtime-token.mjs';
import { getRealtimeTokenSecret, isRealtimeConfigured } from '@/lib/realtime-redis';

export async function GET() {
  await connection();

  const secret = getRealtimeTokenSecret();
  if (!isRealtimeConfigured() || !secret || secret.length < 32) {
    return NextResponse.json(
      { error: 'Realtime socket authentication is not configured.' },
      { status: 503 }
    );
  }

  return NextResponse.json(
    { token: signRealtimeToken({ role: 'storefront' }, secret, 5 * 60) },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
