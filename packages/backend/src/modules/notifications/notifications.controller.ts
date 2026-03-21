import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

/**
 * Get user notifications with pagination
 */
export const getNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 50, 1), 100);
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);
    const unreadOnly = req.query.unreadOnly === 'true';

    const where: any = {
      userId: req.user!.userId,
    };

    if (unreadOnly) {
      where.read = false;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({
        where: {
          userId: req.user!.userId,
          read: false,
        },
      }),
    ]);

    res.json({
      notifications,
      total,
      unreadCount,
      hasMore: offset + notifications.length < total,
    });
  } catch (error) {
    logger.error('Failed to get notifications', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get notifications' });
  }
};

/**
 * Mark notification as read
 */
export const markAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    if (notification.userId !== req.user!.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updated = await prisma.notification.update({
      where: { id },
      data: { read: true },
    });

    res.json(updated);
  } catch (error) {
    logger.error('Failed to mark notification as read', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      notificationId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
};

/**
 * Mark all notifications as read
 */
export const markAllAsRead = async (req: AuthRequest, res: Response) => {
  try {
    await prisma.notification.updateMany({
      where: {
        userId: req.user!.userId,
        read: false,
      },
      data: { read: true },
    });

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    logger.error('Failed to mark all notifications as read', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to mark all as read' });
  }
};

/**
 * Get notification settings
 */
export const getSettings = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId, channelId } = req.query;

    const settings = await prisma.notificationSettings.findMany({
      where: {
        userId: req.user!.userId,
        ...(serverId && { serverId: serverId as string }),
        ...(channelId && { channelId: channelId as string }),
      },
    });

    res.json(settings);
  } catch (error) {
    logger.error('Failed to get notification settings', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get settings' });
  }
};

/**
 * Update notification settings
 */
export const updateSettings = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId, channelId, level, keywords, muteUntil, soundEnabled, desktopEnabled } =
      req.body;

    // Validate level
    if (level && !['ALL', 'MENTIONS', 'NONE'].includes(level)) {
      return res.status(400).json({ error: 'Invalid notification level' });
    }

    const settings = await prisma.notificationSettings.upsert({
      where: {
        userId_serverId_channelId: {
          userId: req.user!.userId,
          serverId: serverId || null,
          channelId: channelId || null,
        },
      },
      create: {
        userId: req.user!.userId,
        serverId: serverId || null,
        channelId: channelId || null,
        level: level || 'ALL',
        keywords: keywords || [],
        muteUntil: muteUntil ? new Date(muteUntil) : null,
        soundEnabled: soundEnabled !== undefined ? soundEnabled : true,
        desktopEnabled: desktopEnabled !== undefined ? desktopEnabled : true,
      },
      update: {
        ...(level && { level }),
        ...(keywords !== undefined && { keywords }),
        ...(muteUntil !== undefined && { muteUntil: muteUntil ? new Date(muteUntil) : null }),
        ...(soundEnabled !== undefined && { soundEnabled }),
        ...(desktopEnabled !== undefined && { desktopEnabled }),
      },
    });

    res.json(settings);
  } catch (error) {
    logger.error('Failed to update notification settings', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to update settings' });
  }
};

/**
 * Delete notification settings (revert to defaults)
 */
export const deleteSettings = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId, channelId } = req.query;

    await prisma.notificationSettings.deleteMany({
      where: {
        userId: req.user!.userId,
        serverId: serverId ? (serverId as string) : null,
        channelId: channelId ? (channelId as string) : null,
      },
    });

    res.json({ message: 'Settings deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete notification settings', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to delete settings' });
  }
};

/**
 * Get unread count
 */
export const getUnreadCount = async (req: AuthRequest, res: Response) => {
  try {
    const count = await prisma.notification.count({
      where: {
        userId: req.user!.userId,
        read: false,
      },
    });

    res.json({ count });
  } catch (error) {
    logger.error('Failed to get unread count', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get unread count' });
  }
};
