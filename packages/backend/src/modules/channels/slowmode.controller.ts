import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.js';
import { SlowmodeService } from '../../services/slowmode.service.js';
import { logger } from '../../utils/logger.js';

const slowmodeService = new SlowmodeService();

export const getSlowmodeStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { channelId } = req.params;

    const remainingSeconds = await slowmodeService.getRemainingTime(
      channelId,
      req.user!.userId
    );

    res.json({ remainingSeconds });
  } catch (error) {
    logger.error('Failed to get slowmode status', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      channelId: req.params.channelId,
    });
    res.status(500).json({ error: 'Failed to get slowmode status' });
  }
};
