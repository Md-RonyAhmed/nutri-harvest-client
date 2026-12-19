export type RealtimeTokenPayload = { role: 'admin' | 'storefront' } | { orderId: string };
export type RealtimeToken =
  | { role: 'admin' | 'storefront'; exp: number }
  | { orderId: string; exp: number };

export function signRealtimeToken(
  payload: RealtimeTokenPayload,
  secret: string,
  ttlSeconds?: number
): string;
export function verifyRealtimeToken(
  token: unknown,
  secret: string | undefined
): RealtimeToken | null;
