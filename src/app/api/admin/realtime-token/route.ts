import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { signRealtimeToken } from '@/lib/realtime-token.mjs';
import { getRealtimeTokenSecret, isRealtimeConfigured } from '@/lib/realtime-redis';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const secret = getRealtimeTokenSecret();
  if (!isRealtimeConfigured() || !secret || secret.length < 32) {
    return NextResponse.json(
      { error: 'Realtime socket authentication is not configured.' },
      { status: 503 }
    );
  }

  return NextResponse.json(
    { token: signRealtimeToken({ role: 'admin' }, secret, 5 * 60) },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
