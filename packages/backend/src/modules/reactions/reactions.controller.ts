import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

/**
 * Add a reaction to a message
 * @route POST /api/messages/:messageId/reactions
 */
export const addReaction = async (req: AuthRequest, res: Response) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body;
    const io = req.app.get('io');

    if (!emoji || typeof emoji !== 'string') {
      return res.status(400).json({ error: 'Emoji is required' });
    }

    // Verify message exists and user has access
    const message = await prisma.message.findUnique({
      where: { id: messageId },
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

    if (message.channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Create or get existing reaction
    const reaction = await prisma.reaction.upsert({
      where: {
        messageId_userId_emoji: {
          messageId,
          userId: req.user!.userId,
          emoji,
        },
      },
      create: {
        messageId,
        userId: req.user!.userId,
        emoji,
      },
      update: {},
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    // Emit reaction to channel room
    io.to(`channel:${message.channelId}`).emit('reaction:add', {
      messageId,
      reaction,
    });

    res.status(201).json(reaction);
  } catch (error: any) {
    logger.error('Failed to add reaction', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      messageId: req.params.messageId,
      emoji: req.body.emoji,
    });
    res.status(500).json({ error: 'Failed to add reaction' });
  }
};

/**
 * Remove a reaction from a message
 * @route DELETE /api/messages/:messageId/reactions/:emoji
 */
export const removeReaction = async (req: AuthRequest, res: Response) => {
  try {
    const { messageId, emoji } = req.params;
    const io = req.app.get('io');

    // Verify message exists and user has access
    const message = await prisma.message.findUnique({
      where: { id: messageId },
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

    if (message.channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete reaction
    await prisma.reaction.deleteMany({
      where: {
        messageId,
        userId: req.user!.userId,
        emoji: decodeURIComponent(emoji),
      },
    });

    // Emit reaction removal to channel room
    io.to(`channel:${message.channelId}`).emit('reaction:remove', {
      messageId,
      userId: req.user!.userId,
      emoji: decodeURIComponent(emoji),
    });

    res.json({ message: 'Reaction removed successfully' });
  } catch (error) {
    logger.error('Failed to remove reaction', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      messageId: req.params.messageId,
      emoji: req.params.emoji,
    });
    res.status(500).json({ error: 'Failed to remove reaction' });
  }
};

/**
 * Get all reactions for a message
 * @route GET /api/messages/:messageId/reactions
 */
export const getMessageReactions = async (req: AuthRequest, res: Response) => {
  try {
    const { messageId } = req.params;

    // Verify message exists and user has access
    const message = await prisma.message.findUnique({
      where: { id: messageId },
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

    if (message.channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get reactions grouped by emoji
    const reactions = await prisma.reaction.findMany({
      where: { messageId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Group reactions by emoji
    const grouped = reactions.reduce((acc, reaction) => {
      if (!acc[reaction.emoji]) {
        acc[reaction.emoji] = {
          emoji: reaction.emoji,
          count: 0,
          users: [],
          hasReacted: false,
        };
      }
      acc[reaction.emoji].count++;
      acc[reaction.emoji].users.push(reaction.user);
      if (reaction.userId === req.user!.userId) {
        acc[reaction.emoji].hasReacted = true;
      }
      return acc;
    }, {} as Record<string, any>);

    res.json(Object.values(grouped));
  } catch (error) {
    logger.error('Failed to get message reactions', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      messageId: req.params.messageId,
    });
    res.status(500).json({ error: 'Failed to get reactions' });
  }
};
