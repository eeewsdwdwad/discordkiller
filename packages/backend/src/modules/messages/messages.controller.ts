import { Response } from 'express';
import { createMessageSchema, updateMessageSchema, forwardMessageSchema } from '@nexus/shared';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { NotificationService } from '../notifications/notifications.service.js';
import { indexMessage, updateMessage as updateSearchIndex, deleteMessage as deleteFromSearchIndex } from '../search/search.service.js';
import { messagesTotal } from '../../utils/metrics.js';
import { VideoMetadataService } from '../videos/video-metadata.service.js';
import { logger } from '../../utils/logger.js';
import { SlowmodeService } from '../../services/slowmode.service.js';

const slowmodeService = new SlowmodeService();

export const createMessage = async (req: AuthRequest, res: Response) => {
  try {
    const data = createMessageSchema.parse(req.body);
    const io = req.app.get('io');
    const notificationService = new NotificationService(io);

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

    const member = channel.server.members[0];
    const userRoles = member.role === 'OWNER' || member.role === 'ADMIN' ? ['OWNER', 'ADMIN'] : [];

    // Check slowmode
    const slowmodeCheck = await slowmodeService.checkSlowmode(
      data.channelId,
      req.user!.userId,
      userRoles
    );

    if (!slowmodeCheck.canSend) {
      return res.status(429).json({
        error: 'Slowmode active',
        remainingSeconds: slowmodeCheck.remainingSeconds,
      });
    }

    // Process video embeds
    const videoEmbeds = await VideoMetadataService.processMessageEmbeds(data.content);

    // Create message
    const message = await prisma.message.create({
      data: {
        content: data.content,
        channelId: data.channelId,
        userId: req.user!.userId,
        encrypted: (data as any).encrypted || false,
        senderKeyId: (data as any).senderKeyId || null,
        embeds: videoEmbeds.length > 0 ? ({ videos: videoEmbeds } as any) : null,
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
        files: true,
      },
    });

    // Record message for slowmode tracking
    await slowmodeService.recordMessage(data.channelId, req.user!.userId);

    // Emit message to channel room
    io.to(`channel:${data.channelId}`).emit('message:new', message);

    // Track message metric
    messagesTotal.inc({ channel_type: channel.type });

    // Process notifications asynchronously
    notificationService
      .processMessageNotification(message, channel, channel.server.id)
      .catch((error) => logger.error('Failed to process notification', { error, messageId: message.id }));

    // Index message in search (async)
    indexMessage(message.id).catch((error) => {
      logger.error('Failed to index message in search', { error, messageId: message.id });
    });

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
        files: {
          select: {
            id: true,
            filename: true,
            originalName: true,
            mimetype: true,
            size: true,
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
        files: {
          select: {
            id: true,
            filename: true,
            originalName: true,
            mimetype: true,
            size: true,
          },
        },
      },
    });

    // Emit update to channel room
    io.to(`channel:${message.channelId}`).emit('message:update', updatedMessage);

    // Update message in search index (async)
    updateSearchIndex(id).catch((error) => {
      logger.error('Failed to update message in search', { error, messageId: id });
    });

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

    // Delete message from search index (async)
    deleteFromSearchIndex(id).catch((error) => {
      logger.error('Failed to delete message from search', { error, messageId: id });
    });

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

export const forwardMessage = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = forwardMessageSchema.parse(req.body);
    const io = req.app.get('io');
    const notificationService = new NotificationService(io);

    // Find original message
    const originalMessage = await prisma.message.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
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

    if (!originalMessage) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Verify user has access to original message's channel
    if (originalMessage.channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied to original message' });
    }

    // Verify user has access to target channel
    const targetChannel = await prisma.channel.findUnique({
      where: { id: data.targetChannelId },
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

    if (!targetChannel) {
      return res.status(404).json({ error: 'Target channel not found' });
    }

    if (targetChannel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied to target channel' });
    }

    // Create forwarded message with metadata
    const forwardedContent = data.comment
      ? `${data.comment}\n\n${originalMessage.content}`
      : originalMessage.content;

    const forwardedMessage = await prisma.message.create({
      data: {
        content: forwardedContent,
        channelId: data.targetChannelId,
        userId: req.user!.userId,
        embeds: {
          type: 'forwarded',
          originalMessageId: originalMessage.id,
          originalAuthor: {
            id: originalMessage.user.id,
            username: originalMessage.user.username,
            avatar: originalMessage.user.avatar,
          },
          originalChannelId: originalMessage.channelId,
          originalTimestamp: originalMessage.createdAt.toISOString(),
          forwardedBy: req.user!.userId,
        } as any,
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

    // Emit message to target channel room
    io.to(`channel:${data.targetChannelId}`).emit('message:new', forwardedMessage);

    // Track message metric
    messagesTotal.inc({ channel_type: targetChannel.type });

    // Process notifications asynchronously
    notificationService
      .processMessageNotification(forwardedMessage, targetChannel, targetChannel.server.id)
      .catch((error) => logger.error('Failed to process notification', { error, messageId: forwardedMessage.id }));

    // Index message in search (async)
    indexMessage(forwardedMessage.id).catch((error) => {
      logger.error('Failed to index message in search', { error, messageId: forwardedMessage.id });
    });

    res.status(201).json(forwardedMessage);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to forward message', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      messageId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to forward message' });
  }
};
