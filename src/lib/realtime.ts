import type { Server as SocketIOServer } from 'socket.io';

declare global {
  var _nutriharvestIo: SocketIOServer | undefined;
}

export type RealtimeEventName =
  | 'order:created'
  | 'order:updated'
  | 'product:created'
  | 'product:updated'
  | 'product:deleted'
  | 'category:updated';

export function emitRealtimeEvent(
  event: RealtimeEventName,
  payload: Record<string, unknown>,
  room?: string
): void {
  const io = globalThis._nutriharvestIo;
  if (!io) return;

  try {
    if (room) {
      io.to(room).emit(event, payload);
    } else {
      io.emit(event, payload);
    }
  } catch {
    // Ignore realtime broadcast errors
  }
}
