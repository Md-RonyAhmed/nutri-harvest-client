import { upgradeWebSocket } from '@vercel/functions';
import { NextResponse } from 'next/server';
import {
  getRealtimeStreamCursor,
  registerRealtimeConnection,
} from '@/lib/realtime';
import { getRealtimeTokenSecret, isRealtimeConfigured } from '@/lib/realtime-redis';
import { verifyRealtimeToken } from '@/lib/realtime-token.mjs';

export const maxDuration = 300;

export async function GET(request: Request) {
  if (!isRealtimeConfigured()) {
    return NextResponse.json({ error: 'Realtime service is not configured.' }, { status: 503 });
  }

  const token = verifyRealtimeToken(
    new URL(request.url).searchParams.get('token'),
    getRealtimeTokenSecret()
  );
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let cursor: string;
  try {
    cursor = await getRealtimeStreamCursor();
  } catch (error) {
    console.error(
      'Could not read the realtime Redis stream:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return NextResponse.json({ error: 'Realtime service is unavailable.' }, { status: 503 });
  }

  return upgradeWebSocket((socket) => {
    registerRealtimeConnection(socket, token, cursor);
  }, { maxPayload: 1024 });
}
