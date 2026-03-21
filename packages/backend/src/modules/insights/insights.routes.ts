import { Router } from 'express';
import { InsightsController } from './insights.controller';
import { authenticateToken } from '../../middleware/auth';

const router = Router();
const insightsController = new InsightsController();

// All routes require authentication
router.use(authenticateToken);

// Server insights routes
router.get('/servers/:id/insights', insightsController.getServerInsights.bind(insightsController));
router.get('/servers/:id/insights/growth', insightsController.getMemberGrowth.bind(insightsController));
router.get('/servers/:id/insights/activity', insightsController.getActivityMetrics.bind(insightsController));
router.get('/servers/:id/insights/engagement', insightsController.getEngagementMetrics.bind(insightsController));
router.get('/servers/:id/insights/retention', insightsController.getRetentionAnalysis.bind(insightsController));

export default router;
