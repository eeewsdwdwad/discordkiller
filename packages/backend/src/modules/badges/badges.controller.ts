import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

// Get all available badges
export const getAllBadges = async (req: AuthRequest, res: Response) => {
  try {
    const badges = await prisma.badge.findMany({
      orderBy: [
        { type: 'asc' },
        { name: 'asc' },
      ],
    });

    res.json(badges);
  } catch (error) {
    logger.error('Failed to get badges', {
      error,
      correlationId: req.correlationId,
    });
    res.status(500).json({ error: 'Failed to get badges' });
  }
};

// Get user's badges
export const getUserBadges = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;

    const userBadges = await prisma.userBadge.findMany({
      where: { userId },
      include: {
        badge: true,
      },
      orderBy: {
        earnedAt: 'desc',
      },
    });

    res.json(userBadges);
  } catch (error) {
    logger.error('Failed to get user badges', {
      error,
      correlationId: req.correlationId,
      userId: req.params.userId,
    });
    res.status(500).json({ error: 'Failed to get user badges' });
  }
};

// Award badge to user (admin only)
export const awardBadge = async (req: AuthRequest, res: Response) => {
  try {
    const { userId, badgeId } = req.body;

    if (!userId || !badgeId) {
      return res.status(400).json({ error: 'userId and badgeId are required' });
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if badge exists
    const badge = await prisma.badge.findUnique({
      where: { id: badgeId },
      select: { id: true },
    });

    if (!badge) {
      return res.status(404).json({ error: 'Badge not found' });
    }

    // Check if user already has this badge
    const existingBadge = await prisma.userBadge.findUnique({
      where: {
        userId_badgeId: {
          userId,
          badgeId,
        },
      },
    });

    if (existingBadge) {
      return res.status(400).json({ error: 'User already has this badge' });
    }

    // Award the badge
    const userBadge = await prisma.userBadge.create({
      data: {
        userId,
        badgeId,
      },
      include: {
        badge: true,
      },
    });

    res.json(userBadge);
  } catch (error) {
    logger.error('Failed to award badge', {
      error,
      correlationId: req.correlationId,
      userId: req.body.userId,
      badgeId: req.body.badgeId,
    });
    res.status(500).json({ error: 'Failed to award badge' });
  }
};

// Remove badge from user (admin only)
export const removeBadge = async (req: AuthRequest, res: Response) => {
  try {
    const { userId, badgeId } = req.params;

    const userBadge = await prisma.userBadge.findUnique({
      where: {
        userId_badgeId: {
          userId,
          badgeId,
        },
      },
    });

    if (!userBadge) {
      return res.status(404).json({ error: 'Badge not found for this user' });
    }

    await prisma.userBadge.delete({
      where: {
        userId_badgeId: {
          userId,
          badgeId,
        },
      },
    });

    res.json({ message: 'Badge removed successfully' });
  } catch (error) {
    logger.error('Failed to remove badge', {
      error,
      correlationId: req.correlationId,
      userId: req.params.userId,
      badgeId: req.params.badgeId,
    });
    res.status(500).json({ error: 'Failed to remove badge' });
  }
};

// Create a new badge (admin only)
export const createBadge = async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, icon, type } = req.body;

    if (!name || !description || !icon || !type) {
      return res.status(400).json({
        error: 'name, description, icon, and type are required'
      });
    }

    if (!['PLATFORM', 'ACHIEVEMENT', 'SERVER'].includes(type)) {
      return res.status(400).json({
        error: 'type must be PLATFORM, ACHIEVEMENT, or SERVER'
      });
    }

    const badge = await prisma.badge.create({
      data: {
        name,
        description,
        icon,
        type,
      },
    });

    res.json(badge);
  } catch (error) {
    logger.error('Failed to create badge', {
      error,
      correlationId: req.correlationId,
    });
    res.status(500).json({ error: 'Failed to create badge' });
  }
};
