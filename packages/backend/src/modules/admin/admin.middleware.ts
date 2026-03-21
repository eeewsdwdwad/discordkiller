import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';
import { env } from '../../config/env.js';

// Admin user IDs (in production, this should be in database or env)
const ADMIN_EMAILS = (env.ADMIN_EMAILS || '').split(',').filter(Boolean);

/**
 * Middleware to check if user is an admin
 */
export const requireAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userEmail = req.user?.email;

    if (!userEmail) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Check if user email is in admin list
    if (!ADMIN_EMAILS.includes(userEmail)) {
      logger.warn('Unauthorized admin access attempt', {
        userId: req.user?.userId,
        email: userEmail,
        path: req.path,
        correlationId: req.correlationId,
      });
      return res.status(403).json({ error: 'Admin access required' });
    }

    logger.info('Admin access granted', {
      userId: req.user?.userId,
      email: userEmail,
      path: req.path,
      correlationId: req.correlationId,
    });

    next();
  } catch (error) {
    logger.error('Admin middleware error', { error, correlationId: req.correlationId });
    res.status(500).json({ error: 'Internal server error' });
  }
};
