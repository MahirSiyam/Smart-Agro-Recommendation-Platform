import { createClient } from 'redis';
import { env } from './env.js';

/** @type {ReturnType<typeof createClient> | null} */
let client = null;

export async function getRedis() {
  if (!client) {
    client = createClient({ url: env.redisUrl });
    client.on('error', (err) => {
      // eslint-disable-next-line no-console
      console.error('Redis Client Error', err);
    });
    await client.connect();
  }
  return client;
}

export const WEATHER_CACHE_TTL_SECONDS = 20 * 60;

export function weatherCacheKey(location) {
  const normalized = location.trim().toLowerCase();
  return `weather:${normalized}`;
}
