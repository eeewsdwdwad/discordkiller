import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.js';
import { subscriptionService, FEATURE_LIMITS } from '../modules/subscriptions/subscriptions.service.js';

export const requireFeature = (feature: keyof typeof FEATURE_LIMITS.FREE) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const hasAccess = await subscriptionService.checkFeatureAccess(req.user!.userId, feature);

      if (!hasAccess) {
        return res.status(403).json({
          error: 'This feature requires a premium subscription',
          feature,
        });
      }

      next();
    } catch (error) {
      res.status(500).json({ error: 'Failed to check feature access' });
    }
  };
};

export const checkFileUploadLimit = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const fileSize = req.headers['content-length'];
    if (!fileSize) {
      return next();
    }

    const limit = await subscriptionService.getFeatureLimit(req.user!.userId, 'fileUploadSize') as number;

    if (parseInt(fileSize) > limit) {
      return res.status(413).json({
        error: 'File size exceeds your plan limit',
        limit,
        size: parseInt(fileSize),
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ error: 'Failed to check file upload limit' });
  }
};
