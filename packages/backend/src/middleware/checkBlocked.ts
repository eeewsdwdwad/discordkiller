import { Response, NextFunction } from 'express';
import prisma from '../config/database.js';
import { AuthRequest } from './auth.js';

export const checkBlocked = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    const targetUserId = req.params.userId || req.body.userId || req.body.friendId;

    if (!userId || !targetUserId) {
      return next();
    }

    // Check if either user has blocked the other
    const block = await prisma.block.findFirst({
      where: {
        OR: [
          { userId, blockedId: targetUserId },
          { userId: targetUserId, blockedId: userId },
        ],
      },
    });

    if (block) {
      return res.status(403).json({ error: 'Action not allowed' });
    }

    next();
  } catch (error) {
    next(error);
  }
};
