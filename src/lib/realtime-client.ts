export type RealtimeEventName =
  | 'order:created'
  | 'order:updated'
  | 'product:created'
  | 'product:updated'
  | 'product:deleted'
  | 'category:updated';

export type RealtimeEvent = {
  event: RealtimeEventName;
  payload: Record<string, unknown>;
};

interface RealtimeConnectionOptions {
  getToken: () => Promise<string>;
  onEvent: (event: RealtimeEvent) => void;
  onStatus?: (connected: boolean) => void;
  onReconnect?: () => void;
}

export function connectRealtime({
  getToken,
  onEvent,
  onStatus,
  onReconnect,
}: RealtimeConnectionOptions): () => void {
  let stopped = false;
  let hasConnected = false;
  let reconnectDelay = 1000;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let socket: WebSocket | null = null;

  const scheduleReconnect = () => {
    if (stopped || reconnectTimer) return;
    const delay = reconnectDelay;
    reconnectDelay = Math.min(reconnectDelay * 2, 30_000);
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      void connect();
    }, delay);
  };

  const connect = async () => {
    if (stopped) return;

    try {
      const token = await getToken();
      if (stopped) return;

      const url = new URL('/api/realtime', window.location.origin);
      url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      url.searchParams.set('token', token);

      const connection = new WebSocket(url);
      socket = connection;

      connection.addEventListener('open', () => {
        reconnectDelay = 1000;
        onStatus?.(true);
        if (hasConnected) onReconnect?.();
        hasConnected = true;
      });

      connection.addEventListener('message', (message) => {
        if (typeof message.data !== 'string') return;
        try {
          const event = JSON.parse(message.data) as RealtimeEvent;
          if (typeof event.event === 'string' && event.payload && typeof event.payload === 'object') {
            onEvent(event);
          }
        } catch (error) {
          console.error(
            'Could not parse realtime event:',
            error instanceof Error ? error.message : 'Unknown error'
          );
        }
      });

      connection.addEventListener('close', () => {
        if (socket === connection) socket = null;
        onStatus?.(false);
        scheduleReconnect();
      });

      connection.addEventListener('error', () => connection.close());
    } catch (error) {
      console.error(
        'Realtime connection failed:',
        error instanceof Error ? error.message : 'Unknown error'
      );
      onStatus?.(false);
      scheduleReconnect();
    }
  };

  void connect();

  return () => {
    stopped = true;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    socket?.close();
    socket = null;
  };
}
