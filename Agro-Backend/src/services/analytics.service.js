import { execute } from '../config/db.js';

/** @returns {Promise<{ cropName: string, count: number }[]>} */
export async function getTopRecommendedCrops(limit = 10) {
  const rows = await execute(
    `SELECT crop_name AS cropName, COUNT(*) AS cnt
     FROM recommendations
     GROUP BY crop_name
     ORDER BY cnt DESC
     LIMIT ?`,
    [limit]
  );
  return (Array.isArray(rows) ? rows : []).map((r) => ({
    cropName: r.cropName,
    count: Number(r.cnt),
  }));
}

/** @returns {Promise<{ location: string, count: number }[]>} */
export async function getRecommendationsByLocation(limit = 12) {
  const rows = await execute(
    `SELECT location_query AS location, COUNT(DISTINCT request_uid) AS cnt
     FROM recommendations
     GROUP BY location_query
     ORDER BY cnt DESC
     LIMIT ?`,
    [limit]
  );
  return (Array.isArray(rows) ? rows : []).map((r) => ({
    location: r.location,
    count: Number(r.cnt),
  }));
}
