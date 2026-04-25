import axios from 'axios';
import { env } from '../config/env.js';

const BASE = 'https://api.openweathermap.org/data/2.5';

function extractRainMm(data) {
  const r = data?.rain;
  if (!r) return 0;
  const mm1h = Number(r['1h'] || 0);
  const mm3h = Number(r['3h'] || 0);
  return mm3h || mm1h || 0;
}

/**
 * @param {string} location
 * @returns {Promise<{ locationQuery: string, lat: number|null, lon: number|null, temperatureC: number, rainfallMm: number, humidityPct: number|null, description: string|null, raw: object }>}
 */
export async function fetchCurrentWeather(location) {
  if (!env.openWeatherApiKey) {
    const e = new Error('OpenWeatherMap API key is not configured');
    e.statusCode = 503;
    throw e;
  }

  const q = location.trim();
  if (!q) {
    const e = new Error('Location is required');
    e.statusCode = 400;
    throw e;
  }

  try {
    const { data } = await axios.get(`${BASE}/weather`, {
      params: {
        q,
        units: 'metric',
        appid: env.openWeatherApiKey,
      },
      timeout: 12_000,
    });

    const temperatureC = Number(data?.main?.temp);
    if (Number.isNaN(temperatureC)) {
      const e = new Error('Unexpected weather API response');
      e.statusCode = 502;
      throw e;
    }

    return {
      locationQuery: q,
      lat: data?.coord?.lat ?? null,
      lon: data?.coord?.lon ?? null,
      temperatureC,
      rainfallMm: extractRainMm(data),
      humidityPct:
        data?.main?.humidity != null ? Number(data.main.humidity) : null,
      description: data?.weather?.[0]?.description ?? null,
      raw: data,
    };
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      const e = new Error(
        status === 404
          ? 'Location not found. Try city, country (e.g. Dhaka, BD).'
          : 'Weather service temporarily unavailable.'
      );
      e.statusCode = status === 404 ? 404 : 502;
      e.details = err.response?.data;
      throw e;
    }
    throw err;
  }
}
