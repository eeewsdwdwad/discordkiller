import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

export interface ActivityFeedItem {
  id: string;
  type: 'message' | 'join' | 'channel_create' | 'server_update';
  userId: string;
  username: string;
  userAvatar: string | null;
  serverId: string;
  serverName: string;
  channelId?: string;
  channelName?: string;
  content?: string;
  timestamp: Date;
}

/**
 * Get activity feed for the current user
 * Shows recent activities from servers the user is a member of
 */
export const getActivityFeed = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const limit = parseInt(req.query.limit as string) || 20;

    // Get user's servers
    const userServers = await prisma.serverMember.findMany({
      where: { userId },
      select: { serverId: true },
    });

    const serverIds = userServers.map((s) => s.serverId);

    if (serverIds.length === 0) {
      return res.json([]);
    }

    // Get recent messages from user's servers (last 24 hours)
    const recentMessages = await prisma.message.findMany({
      where: {
        channel: {
          serverId: { in: serverIds },
        },
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        channel: {
          select: {
            id: true,
            name: true,
            serverId: true,
            server: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });

    // Get recent server joins (last 7 days)
    const recentJoins = await prisma.serverMember.findMany({
      where: {
        serverId: { in: serverIds },
        joinedAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        server: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        joinedAt: 'desc',
      },
      take: 10,
    });

    // Combine and format activities
    const activities: ActivityFeedItem[] = [];

    // Add message activities
    recentMessages.forEach((msg) => {
      activities.push({
        id: `msg-${msg.id}`,
        type: 'message',
        userId: msg.user.id,
        username: msg.user.username,
        userAvatar: msg.user.avatar,
        serverId: msg.channel.server.id,
        serverName: msg.channel.server.name,
        channelId: msg.channel.id,
        channelName: msg.channel.name,
        content: msg.content.substring(0, 100), // Truncate long messages
        timestamp: msg.createdAt,
      });
    });

    // Add join activities
    recentJoins.forEach((join) => {
      activities.push({
        id: `join-${join.id}`,
        type: 'join',
        userId: join.user.id,
        username: join.user.username,
        userAvatar: join.user.avatar,
        serverId: join.server.id,
        serverName: join.server.name,
        timestamp: join.joinedAt,
      });
    });

    // Sort by timestamp and limit
    activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    const limitedActivities = activities.slice(0, limit);

    res.json(limitedActivities);
  } catch (error) {
    logger.error('Failed to get activity feed', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get activity feed' });
  }
};
