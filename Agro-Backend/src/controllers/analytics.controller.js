import {
  getRecommendationsByLocation,
  getTopRecommendedCrops,
} from '../services/analytics.service.js';

export async function getAnalytics(req, res, next) {
  try {
    const [topCrops, byLocation] = await Promise.all([
      getTopRecommendedCrops(10),
      getRecommendationsByLocation(12),
    ]);
    res.json({ topCrops, byLocation });
  } catch (err) {
    next(err);
  }
}
