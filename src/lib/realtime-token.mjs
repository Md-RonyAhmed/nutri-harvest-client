import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * @typedef {{ role: 'admin' | 'storefront' } | { orderId: string }} RealtimeTokenPayload
 * @typedef {{ role: 'admin' | 'storefront'; exp: number } | { orderId: string; exp: number }} RealtimeToken
 */

/**
 * @param {RealtimeTokenPayload} payload
 * @param {string} secret
 * @param {number} ttlSeconds
 */
export function signRealtimeToken(payload, secret, ttlSeconds = 300) {
  if (secret.length < 32 || !Number.isInteger(ttlSeconds) || ttlSeconds < 1) {
    throw new Error('Realtime token configuration is invalid.');
  }

  const encoded = Buffer.from(
    JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttlSeconds }),
    'utf8'
  ).toString('base64url');
  const signature = createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
}

/**
 * @param {unknown} token
 * @param {string | undefined} secret
 * @returns {RealtimeToken | null}
 */
export function verifyRealtimeToken(token, secret) {
  if (typeof token !== 'string' || !secret || secret.length < 32) return null;

  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, signature] = parts;
    const expected = createHmac('sha256', secret).update(encoded).digest();
    const actual = Buffer.from(signature, 'base64url');
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;

    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!Number.isInteger(payload.exp) || payload.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    if (payload.role === 'admin' || payload.role === 'storefront') return payload;
    if (typeof payload.orderId === 'string' && payload.orderId.trim()) return payload;
    return null;
  } catch {
    return null;
  }
}
