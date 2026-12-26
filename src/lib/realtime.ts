import { randomUUID } from 'node:crypto';
import type { WebSocket } from 'ws';
import { isRealtimeConfigured, realtimeRedis } from '@/lib/realtime-redis';
import type { RealtimeToken } from '@/lib/realtime-token.mjs';

const REALTIME_STREAM_KEY = 'nutriharvest:realtime:v1';
const MAX_STREAM_LENGTH = 1000;

export type RealtimeEventName =
  | 'order:created'
  | 'order:updated'
  | 'product:created'
  | 'product:updated'
  | 'product:deleted'
  | 'category:updated';

type RealtimeEvent = {
  event: RealtimeEventName;
  payload: Record<string, unknown>;
  room?: string;
};

function isValidDelivery(
  event: string,
  payload: Record<string, unknown>,
  room: string | undefined
): event is RealtimeEventName {
  if (event === 'order:created') return room === 'admin';
  if (event === 'order:updated') {
    return (
      room === 'admin' ||
      (typeof payload.orderId === 'string' && room === `order:${payload.orderId}`)
    );
  }
  return (
    (event === 'product:created' ||
      event === 'product:updated' ||
      event === 'product:deleted' ||
      event === 'category:updated') &&
    room === undefined
  );
}

type Connection = {
  socket: WebSocket;
  room: string | null;
};

type RealtimeHub = {
  instanceId: string;
  connections: Set<Connection>;
  reader: ReturnType<NonNullable<typeof realtimeRedis>['duplicate']> | null;
  reading: boolean;
  cursor: string | null;
};

const globalForRealtime = globalThis as typeof globalThis & {
  _nutriHarvestRealtimeHub?: RealtimeHub;
};

const hub =
  globalForRealtime._nutriHarvestRealtimeHub ??
  (globalForRealtime._nutriHarvestRealtimeHub = {
    instanceId: randomUUID(),
    connections: new Set(),
    reader: null,
    reading: false,
    cursor: null,
  });

function sendEvent(connection: Connection, event: RealtimeEvent): void {
  if (connection.socket.readyState !== 1) return;
  try {
    connection.socket.send(JSON.stringify(event));
  } catch (error) {
    console.error(
      'Could not send realtime event to a connected client:',
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
}

function deliverLocally(event: RealtimeEvent): void {
  for (const connection of hub.connections) {
    const shouldDeliver =
      event.room === undefined
        ? connection.room === null || connection.room === 'admin'
        : connection.room === event.room;
    if (shouldDeliver) sendEvent(connection, event);
  }
}

function decodeStreamFields(fields: string[]): Record<string, string> {
  const result: Record<string, string> = {};
  for (let index = 0; index + 1 < fields.length; index += 2) {
    result[fields[index]] = fields[index + 1];
  }
  return result;
}

async function readEvents(initialCursor?: string): Promise<void> {
  if (!realtimeRedis || hub.reading || hub.connections.size === 0) return;

  const reader = realtimeRedis.duplicate({ maxRetriesPerRequest: null });
  hub.reader = reader;
  hub.reading = true;

  try {
    let lastId = initialCursor ?? hub.cursor ?? undefined;
    if (!lastId) {
      const tail = await realtimeRedis.xrevrange(REALTIME_STREAM_KEY, '+', '-', 'COUNT', 1);
      lastId = tail[0]?.[0] ?? '0-0';
    }
    hub.cursor = lastId;

    while (hub.reading && hub.connections.size > 0) {
      const entries = (await reader.xread(
        'COUNT',
        100,
        'BLOCK',
        5000,
        'STREAMS',
        REALTIME_STREAM_KEY,
        lastId
      )) as Array<[string, Array<[string, string[]]>]> | null;

      if (!entries) continue;

      for (const [, streamEntries] of entries) {
        for (const [id, rawFields] of streamEntries) {
          lastId = id;
          hub.cursor = id;
          const fields = decodeStreamFields(rawFields);
          if (fields.origin === hub.instanceId || !fields.event || !fields.payload) continue;

          try {
            const event = fields.event;
            const payload = JSON.parse(fields.payload) as Record<string, unknown>;
            const room = fields.room || undefined;
            if (!isValidDelivery(event, payload, room)) {
              console.error('Rejected invalid realtime event from Redis stream.');
              continue;
            }
            deliverLocally({ event, payload, room });
          } catch (error) {
            console.error(
              'Invalid event in realtime Redis stream:',
              error instanceof Error ? error.message : 'Unknown error'
            );
          }
        }
      }
    }
  } catch (error) {
    if (hub.reading) {
      console.error(
        'Realtime Redis stream reader failed:',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  } finally {
    if (hub.reader === reader) {
      hub.reader = null;
      hub.reading = false;
    }
    reader.disconnect();
    if (hub.connections.size > 0 && !hub.reading) {
      setTimeout(() => void readEvents(hub.cursor ?? undefined), 1000);
    }
  }
}

export async function getRealtimeStreamCursor(): Promise<string> {
  if (!realtimeRedis) return '0-0';
  const tail = await realtimeRedis.xrevrange(REALTIME_STREAM_KEY, '+', '-', 'COUNT', 1);
  return tail[0]?.[0] ?? '0-0';
}

export function registerRealtimeConnection(
  socket: WebSocket,
  token: RealtimeToken,
  cursor: string
): void {
  if (!isRealtimeConfigured()) {
    socket.close(1011, 'Realtime service is not configured.');
    return;
  }

  const room = 'role' in token
    ? token.role === 'admin'
      ? 'admin'
      : null
    : `order:${token.orderId}`;
  const connection = { socket, room };
  hub.connections.add(connection);

  const expiryTimer = setTimeout(
    () => socket.close(1000, 'Realtime access token expired.'),
    Math.max(0, token.exp * 1000 - Date.now())
  );
  const removeConnection = () => {
    clearTimeout(expiryTimer);
    hub.connections.delete(connection);
    if (hub.connections.size === 0) {
      hub.reading = false;
      hub.reader?.disconnect();
      hub.reader = null;
    }
  };

  socket.on('close', removeConnection);
  socket.on('error', removeConnection);
  void readEvents(cursor);
}

export async function emitRealtimeEvent(
  event: RealtimeEventName,
  payload: Record<string, unknown>,
  room?: string
): Promise<void> {
  if (!isValidDelivery(event, payload, room)) {
    console.error(`Realtime event "${event}" rejected because its delivery room is invalid.`);
    return;
  }

  const realtimeEvent = { event, payload, room };
  deliverLocally(realtimeEvent);

  if (!realtimeRedis) {
    if (process.env.NODE_ENV === 'production') {
      console.error(`Realtime event "${event}" was not published: REDIS_URL is not configured.`);
    }
    return;
  }

  try {
    await realtimeRedis.xadd(
      REALTIME_STREAM_KEY,
      'MAXLEN',
      '~',
      MAX_STREAM_LENGTH,
      '*',
      'event',
      event,
      'payload',
      JSON.stringify(payload),
      'room',
      room ?? '',
      'origin',
      hub.instanceId
    );
  } catch (error) {
    console.error(
      `Realtime event "${event}" could not be published to Redis:`,
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
}
