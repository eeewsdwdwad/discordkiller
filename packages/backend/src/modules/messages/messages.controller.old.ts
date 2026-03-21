import { Response } from 'express';
import { createMessageSchema, updateMessageSchema } from '@nexus/shared';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';
import { generateEmbeds } from '../../utils/embed-generator.js';

/**
 * Create a new message in a channel.
 * Broadcasts the message to all channel members via WebSocket.
 *
 * @route POST /api/channels/:channelId/messages
 * @param req - Authenticated request with message data
 * @param res - Express response object
 * @returns Created message object with user information
 * @requires Authentication and channel access
 *
 * @example
 * Request body:
 * {
 *   "channelId": "uuid",
 *   "content": "Hello world!"
 * }
 *
 * Response (201):
 * {
 *   "id": "uuid",
 *   "channelId": "uuid",
 *   "userId": "uuid",
 *   "content": "Hello world!",
 *   "createdAt": "2026-03-21T10:00:00Z",
 *   "user": {
 *     "id": "uuid",
 *     "username": "johndoe",
 *     "avatar": "url"
 *   }
 * }
 */
export const createMessage = async (req: AuthRequest, res: Response) => {
  try {
    const data = createMessageSchema.parse(req.body);
    const io = req.app.get('io');

    // Verify user has access to channel
    const channel = await prisma.channel.findUnique({
      where: { id: data.channelId },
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

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    if (channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        content: data.content,
        channelId: data.channelId,
        userId: req.user!.userId,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
          },
        },
        reactions: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    // Generate embeds asynchronously (don't block response)
    generateEmbeds(data.content).then(async (embeds) => {
      if (embeds.length > 0) {
        const updatedMessage = await prisma.message.update({
          where: { id: message.id },
          data: { embeds: embeds as any },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                status: true,
              },
            },
            reactions: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                    avatar: true,
                  },
                },
              },
            },
          },
        });
        // Emit updated message with embeds
        io.to(`channel:${data.channelId}`).emit('message:update', updatedMessage);
      }
    }).catch((error) => {
      logger.error('Failed to generate embeds', { error, messageId: message.id });
    });

    // Emit message to channel room
    io.to(`channel:${data.channelId}`).emit('message:new', message);

    res.status(201).json(message);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to create message', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      channelId: req.body.channelId,
    });
    res.status(500).json({ error: 'Failed to create message' });
  }
};

/**
 * Get message history for a channel with pagination.
 * Returns messages in reverse chronological order (newest first).
 *
 * @route GET /api/channels/:channelId/messages
 * @param req - Authenticated request with channelId param and query params
 * @param res - Express response object
 * @returns Paginated message array with user information
 * @requires Authentication and channel access
 *
 * @example
 * Query params:
 * - limit: Number of messages (1-100, default: 50)
 * - before: Message ID for pagination (optional)
 *
 * Response (200):
 * {
 *   "messages": [
 *     {
 *       "id": "uuid",
 *       "content": "Hello!",
 *       "createdAt": "2026-03-21T10:00:00Z",
 *       "user": { "id": "uuid", "username": "johndoe" }
 *     }
 *   ],
 *   "hasMore": true
 * }
 */
export const getChannelMessages = async (req: AuthRequest, res: Response) => {
  try {
    const { channelId } = req.params;
    const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 50, 1), 100);
    const before = req.query.before as string;

    // Verify user has access to channel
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

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    if (channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Fetch messages
    const messages = await prisma.message.findMany({
      where: {
        channelId,
        ...(before && {
          createdAt: {
            lt: new Date(before),
          },
        }),
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
          },
        },
        reactions: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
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

    res.json(messages.reverse());
  } catch (error) {
    logger.error('Failed to get channel messages', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      channelId: req.params.channelId,
    });
    res.status(500).json({ error: 'Failed to get messages' });
  }
};

export const updateMessage = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateMessageSchema.parse(req.body);
    const io = req.app.get('io');

    // Find message
    const message = await prisma.message.findUnique({
      where: { id },
      include: {
        channel: true,
      },
    });

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Verify user owns the message
    if (message.userId !== req.user!.userId) {
      return res.status(403).json({ error: 'You can only edit your own messages' });
    }

    // Update message
    const updatedMessage = await prisma.message.update({
      where: { id },
      data: {
        content: data.content,
        editedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
          },
        },
      },
    });

    // Emit update to channel room
    io.to(`channel:${message.channelId}`).emit('message:update', updatedMessage);

    res.json(updatedMessage);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to update message', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      messageId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to update message' });
  }
};

export const deleteMessage = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const io = req.app.get('io');

    // Find message
    const message = await prisma.message.findUnique({
      where: { id },
      include: {
        channel: {
          include: {
            server: {
              include: {
                members: {
                  where: { userId: req.user!.userId },
                },
              },
            },
          },
        },
      },
    });

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Check if user owns message or is admin/owner
    const isOwner = message.userId === req.user!.userId;
    const isAdmin = message.channel.server.members.some(
      (m) => m.userId === req.user!.userId && ['OWNER', 'ADMIN'].includes(m.role)
    );

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete message
    await prisma.message.delete({
      where: { id },
    });

    // Emit delete to channel room
    io.to(`channel:${message.channelId}`).emit('message:delete', { id });

    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete message', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      messageId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to delete message' });
  }
};
