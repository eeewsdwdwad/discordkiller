import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

const PIN_LIMIT = 500;

/**
 * Pin a message
 * @route POST /api/messages/:id/pin
 */
export const pinMessage = async (req: AuthRequest, res: Response) => {
  try {
    const { id: messageId } = req.params;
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

    // Check if user is admin or owner
    const member = message.channel.server.members[0];
    if (!['OWNER', 'ADMIN'].includes(member.role)) {
      return res.status(403).json({ error: 'Only admins and owners can pin messages' });
    }

    // Check pin limit
    const pinCount = await prisma.pinnedMessage.count({
      where: { channelId: message.channelId },
    });

    if (pinCount >= PIN_LIMIT) {
      return res.status(400).json({ error: `Channel has reached the pin limit of ${PIN_LIMIT}` });
    }

    // Check if already pinned
    const existingPin = await prisma.pinnedMessage.findUnique({
      where: { messageId },
    });

    if (existingPin) {
      return res.status(400).json({ error: 'Message is already pinned' });
    }

    // Create pin
    const pinnedMessage = await prisma.pinnedMessage.create({
      data: {
        messageId,
        channelId: message.channelId,
        pinnedBy: req.user!.userId,
      },
      include: {
        message: {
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
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    // Emit pin event to channel room
    io.to(`channel:${message.channelId}`).emit('message:pin', {
      messageId,
      pinnedMessage,
    });

    res.status(201).json(pinnedMessage);
  } catch (error: any) {
    logger.error('Failed to pin message', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      messageId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to pin message' });
  }
};

/**
 * Unpin a message
 * @route DELETE /api/messages/:id/unpin
 */
export const unpinMessage = async (req: AuthRequest, res: Response) => {
  try {
    const { id: messageId } = req.params;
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

    // Check if user is admin or owner
    const member = message.channel.server.members[0];
    if (!['OWNER', 'ADMIN'].includes(member.role)) {
      return res.status(403).json({ error: 'Only admins and owners can unpin messages' });
    }

    // Check if pinned
    const pinnedMessage = await prisma.pinnedMessage.findUnique({
      where: { messageId },
    });

    if (!pinnedMessage) {
      return res.status(404).json({ error: 'Message is not pinned' });
    }

    // Delete pin
    await prisma.pinnedMessage.delete({
      where: { messageId },
    });

    // Emit unpin event to channel room
    io.to(`channel:${message.channelId}`).emit('message:unpin', {
      messageId,
    });

    res.json({ message: 'Message unpinned successfully' });
  } catch (error: any) {
    logger.error('Failed to unpin message', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      messageId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to unpin message' });
  }
};

/**
 * Get pinned messages for a channel
 * @route GET /api/channels/:id/pins
 */
export const getChannelPins = async (req: AuthRequest, res: Response) => {
  try {
    const { id: channelId } = req.params;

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

    // Get pinned messages
    const pinnedMessages = await prisma.pinnedMessage.findMany({
      where: { channelId },
      include: {
        message: {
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
        },
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        pinnedAt: 'desc',
      },
    });

    res.json(pinnedMessages);
  } catch (error: any) {
    logger.error('Failed to get pinned messages', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      channelId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get pinned messages' });
  }
};
