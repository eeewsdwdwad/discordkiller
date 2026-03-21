import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';
import { searchMessages, batchIndexMessages } from './search.service.js';
import prisma from '../../config/database.js';
import { z } from 'zod';

const searchQuerySchema = z.object({
  q: z.string().min(1, 'Query is required'),
  serverId: z.string().optional(),
  channelId: z.string().optional(),
  limit: z.string().optional(),
  offset: z.string().optional(),
});

/**
 * Search messages across channels
 * @route GET /api/search/messages
 */
export const searchMessagesController = async (req: AuthRequest, res: Response) => {
  try {
    const validation = searchQuerySchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        error: validation.error.errors[0].message
      });
    }

    const { q, serverId, channelId, limit, offset } = validation.data;

    // Verify user has access to the server
    if (serverId) {
      const serverMember = await prisma.serverMember.findFirst({
        where: {
          serverId,
          userId: req.user!.userId,
        },
      });

      if (!serverMember) {
        return res.status(403).json({ error: 'Access denied to this server' });
      }
    }

    // Verify user has access to the channel
    if (channelId) {
      const channel = await prisma.channel.findUnique({
        where: { id: channelId },
        include: {
          server: {
            include: {
              members: {
                where: { userId: req.user!.userId },
              },
            },
          },
        },
      });

      if (!channel || channel.server.members.length === 0) {
        return res.status(403).json({ error: 'Access denied to this channel' });
      }
    }

    const results = await searchMessages({
      query: q,
      serverId,
      channelId,
      limit: limit ? parseInt(limit) : 50,
      offset: offset ? parseInt(offset) : 0,
    });

    res.json(results);
  } catch (error) {
    logger.error('Failed to search messages', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to search messages' });
  }
};

/**
 * Get search history for the current user
 * @route GET /api/search/history
 */
export const getSearchHistory = async (req: AuthRequest, res: Response) => {
  try {
    // For now, return empty array - can be implemented with Redis or database
    // This would store recent searches per user
    res.json({ history: [] });
  } catch (error) {
    logger.error('Failed to get search history', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get search history' });
  }
};

/**
 * Reindex all messages (admin only)
 * @route POST /api/search/reindex
 */
export const reindexMessages = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.body;

    // Verify user is admin/owner if serverId is provided
    if (serverId) {
      const serverMember = await prisma.serverMember.findFirst({
        where: {
          serverId,
          userId: req.user!.userId,
          role: { in: ['OWNER', 'ADMIN'] },
        },
      });

      if (!serverMember) {
        return res.status(403).json({ error: 'Admin access required' });
      }
    }

    // Start batch indexing in background
    batchIndexMessages(serverId).catch((error) => {
      logger.error('Background batch indexing failed', { error });
    });

    res.json({ message: 'Reindexing started' });
  } catch (error) {
    logger.error('Failed to start reindexing', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to start reindexing' });
  }
};
