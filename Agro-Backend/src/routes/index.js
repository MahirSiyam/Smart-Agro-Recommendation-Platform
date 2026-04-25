import { Router } from 'express';
import { getHealth } from '../controllers/health.controller.js';
import { postRecommendation } from '../controllers/recommendation.controller.js';
import { getAnalytics } from '../controllers/analytics.controller.js';
import { apiLimiter, recommendationLimiter } from '../middleware/rateLimiter.js';

export const router = Router();

router.get('/health', getHealth);

router.use(apiLimiter);
router.get('/analytics', getAnalytics);
router.post('/recommendations', recommendationLimiter, postRecommendation);
