import { getRedis, weatherCacheKey, WEATHER_CACHE_TTL_SECONDS } from '../config/redis.js';
import { execute } from '../config/db.js';
import { fetchCurrentWeather } from './openweather.service.js';

/**
 * @param {string} location
 */
export async function getWeatherForLocation(location) {
  const redis = await getRedis();
  const key = weatherCacheKey(location);
  const cached = await redis.get(key);
  if (cached) {
    return { ...JSON.parse(cached), cacheHit: true };
  }

  const fresh = await fetchCurrentWeather(location);
  const payload = { ...fresh, cacheHit: false };
  await redis.setEx(key, WEATHER_CACHE_TTL_SECONDS, JSON.stringify(payload));
  return payload;
}

/**
 * @param {object} params
 * @param {string} params.locationQuery
 * @param {number|null} params.lat
 * @param {number|null} params.lon
 * @param {number} params.temperatureC
 * @param {number} params.rainfallMm
 * @param {number|null} params.humidityPct
 * @param {string|null} params.description
 * @param {object} params.rawPayload
 * @returns {Promise<number>}
 */
export async function persistWeatherHistory(params) {
  const sql = `
    INSERT INTO weather_history
      (location_query, lat, lon, temperature_c, rainfall_mm, humidity_pct, description, raw_payload)
    VALUES
      (?, ?, ?, ?, ?, ?, ?, CAST(? AS JSON))
  `;
  const result = await execute(sql, [
    params.locationQuery,
    params.lat,
    params.lon,
    params.temperatureC,
    params.rainfallMm,
    params.humidityPct,
    params.description,
    JSON.stringify(params.rawPayload ?? {}),
  ]);
  return Number(result.insertId);
}
