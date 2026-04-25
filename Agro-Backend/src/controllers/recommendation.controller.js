import { createRecommendation } from '../services/recommendation.service.js';

const SOIL_TYPES = new Set(['clay', 'loam', 'sand', 'silt', 'peat']);

export async function postRecommendation(req, res, next) {
  try {
    const { location, soilType, userId } = req.body ?? {};
    const soil = String(soilType || '').toLowerCase();
    if (!SOIL_TYPES.has(soil)) {
      return res.status(400).json({
        error: 'Invalid soil type',
        allowed: [...SOIL_TYPES],
      });
    }

    const payload = await createRecommendation({
      location,
      soilType: soil,
      userId,
    });
    res.status(200).json(payload);
  } catch (err) {
    next(err);
  }
}
