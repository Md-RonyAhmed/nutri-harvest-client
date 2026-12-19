import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL?.trim();
const configuredSecret = process.env.REALTIME_TOKEN_SECRET?.trim();

export function getRealtimeTokenSecret(): string | undefined {
  if (configuredSecret && configuredSecret.length >= 32) return configuredSecret;
  if (process.env.NODE_ENV !== 'production') {
    return 'nutriharvest-local-realtime-secret-change-me';
  }
  return undefined;
}

export const realtimeRedis = redisUrl
  ? new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      retryStrategy: (times) => Math.min(times * 200, 5000),
    })
  : null;

realtimeRedis?.on('error', (error) => {
  console.error('Realtime Redis connection error:', error.message);
});

export function isRealtimeConfigured(): boolean {
  return Boolean(
    getRealtimeTokenSecret() && (realtimeRedis || process.env.NODE_ENV !== 'production')
  );
}
