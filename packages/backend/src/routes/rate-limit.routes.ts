import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import {
  getRateLimitStats,
  clearUserRateLimit,
  RATE_LIMIT_CONFIG,
  getUserTier,
} from '../middleware/advanced-rate-limit.js';
import { logger } from '../utils/logger.js';

const router = Router();

/**
 * GET /api/rate-limits/me
 * Get current user's rate limit status
 */
router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = (req as any).user?.userId || (req as any).user?.id;
    const tier = getUserTier(req);
    const stats = await getRateLimitStats(userId);

    res.json({
      tier,
      limits: RATE_LIMIT_CONFIG.tiers[tier],
      endpoints: RATE_LIMIT_CONFIG.endpoints,
      current: stats,
    });
  } catch (error) {
    logger.error('Failed to get rate limit stats', { error });
    res.status(500).json({ error: 'Failed to get rate limit stats' });
  }
});

/**
 * DELETE /api/rate-limits/users/:userId
 * Clear rate limits for a specific user (admin only)
 */
router.delete('/users/:userId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const currentUser = (req as any).user;

    // Check if user is admin (you'd implement proper admin check)
    if (!currentUser.isAdmin) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const { userId } = req.params;
    await clearUserRateLimit(userId);

    logger.info('Rate limits cleared', {
      userId,
      clearedBy: currentUser.userId || currentUser.id
    });

    res.json({ message: 'Rate limits cleared successfully' });
  } catch (error) {
    logger.error('Failed to clear rate limits', { error });
    res.status(500).json({ error: 'Failed to clear rate limits' });
  }
});

/**
 * GET /api/rate-limits/config
 * Get rate limit configuration
 */
router.get('/config', (req: AuthRequest, res: Response) => {
  res.json({
    tiers: RATE_LIMIT_CONFIG.tiers,
    endpoints: RATE_LIMIT_CONFIG.endpoints,
  });
});

export default router;
