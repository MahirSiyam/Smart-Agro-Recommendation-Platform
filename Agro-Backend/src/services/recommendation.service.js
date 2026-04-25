import { randomUUID } from 'node:crypto';
import { execute } from '../config/db.js';
import { getWeatherForLocation, persistWeatherHistory } from './weather.service.js';
import { scoreCrops } from './cropModel.service.js';

async function resolveUserId(userId) {
  if (userId == null || !Number.isFinite(Number(userId))) return null;
  const id = Number(userId);
  const rows = await execute('SELECT id FROM users WHERE id = ? LIMIT 1', [id]);
  if (!Array.isArray(rows) || rows.length === 0) return null;
  return id;
}

/**
 * @param {{ location: string, soilType: string, userId?: number|null }} input
 */
export async function createRecommendation(input) {
  const location = String(input.location || '').trim();
  const soilType = String(input.soilType || '').trim().toLowerCase();
  if (!location) {
    const e = new Error('Location is required');
    e.statusCode = 400;
    throw e;
  }
  if (!soilType) {
    const e = new Error('Soil type is required');
    e.statusCode = 400;
    throw e;
  }

  const weather = await getWeatherForLocation(location);
  const weatherHistoryId = await persistWeatherHistory({
    locationQuery: weather.locationQuery,
    lat: weather.lat,
    lon: weather.lon,
    temperatureC: weather.temperatureC,
    rainfallMm: weather.rainfallMm,
    humidityPct: weather.humidityPct,
    description: weather.description,
    rawPayload: weather.raw ?? {},
  });

  const ranked = scoreCrops({
    temperatureC: weather.temperatureC,
    rainfallMm: weather.rainfallMm,
    soilType,
  });

  const top3 = ranked.slice(0, 3).map((r, i) => ({
    rank: i + 1,
    cropName: r.cropName,
    score: r.score,
    temperatureC: weather.temperatureC,
    rainfallMm: weather.rainfallMm,
  }));

  const userId = await resolveUserId(input.userId);
  const requestUid = randomUUID();

  for (const row of top3) {
    await execute(
      `INSERT INTO recommendations
        (request_uid, user_id, weather_history_id, location_query, soil_type, crop_name, score, rank_position, temperature_c, rainfall_mm)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        requestUid,
        userId,
        weatherHistoryId,
        weather.locationQuery,
        soilType,
        row.cropName,
        row.score,
        row.rank,
        weather.temperatureC,
        weather.rainfallMm,
      ]
    );
  }

  return {
    location: weather.locationQuery,
    soilType,
    cacheHit: Boolean(weather.cacheHit),
    weather: {
      temperatureC: weather.temperatureC,
      rainfallMm: weather.rainfallMm,
      humidityPct: weather.humidityPct,
      description: weather.description,
    },
    recommendations: top3,
  };
}
