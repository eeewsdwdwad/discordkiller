import { Response } from 'express';
import prisma from '../../config/database.js';
import { BotRequest } from '../../middleware/botAuth.js';
import { logger } from '../../utils/logger.js';

/**
 * Send a message as a bot
 * @route POST /api/v1/channels/:id/messages
 */
export const sendMessage = async (req: BotRequest, res: Response) => {
  try {
    const { id: channelId } = req.params;
    const { content, embeds } = req.body;

    if (!content && !embeds) {
      return res.status(400).json({ error: 'Message must have content or embeds' });
    }

    // Verify bot has access to channel
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: {
        server: {
          include: {
            botInstallations: {
              where: { botId: req.bot!.id },
            },
          },
        },
      },
    });

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    if (channel.server.botInstallations.length === 0) {
      return res.status(403).json({ error: 'Bot not installed in this server' });
    }

    // Create message (using bot owner's ID as userId for now)
    const message = await prisma.message.create({
      data: {
        content: content || '',
        embeds: embeds || null,
        channelId,
        userId: req.bot!.ownerId,
      },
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

    // Emit message via WebSocket
    const io = req.app.get('io');
    if (io) {
      io.to(`channel:${channelId}`).emit('message:new', {
        ...message,
        author: {
          id: req.bot!.id,
          username: req.bot!.name,
          bot: true,
        },
      });
    }

    logger.info('Bot message sent', {
      botId: req.bot!.id,
      channelId,
      messageId: message.id,
    });

    res.status(201).json(message);
  } catch (error) {
    logger.error('Failed to send bot message', {
      error,
      botId: req.bot?.id,
      channelId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to send message' });
  }
};

/**
 * Get guild/server information
 * @route GET /api/v1/guilds/:id
 */
export const getGuild = async (req: BotRequest, res: Response) => {
  try {
    const { id: serverId } = req.params;

    // Verify bot is installed in server
    const installation = await prisma.botInstallation.findUnique({
      where: {
        botId_serverId: {
          botId: req.bot!.id,
          serverId,
        },
      },
      include: {
        server: {
          include: {
            channels: {
              select: {
                id: true,
                name: true,
                type: true,
                position: true,
              },
              orderBy: { position: 'asc' },
            },
            roles: {
              select: {
                id: true,
                name: true,
                permissions: true,
                color: true,
                position: true,
              },
              orderBy: { position: 'desc' },
            },
            _count: {
              select: { members: true },
            },
          },
        },
      },
    });

    if (!installation) {
      return res.status(403).json({ error: 'Bot not installed in this server' });
    }

    res.json({
      id: installation.server.id,
      name: installation.server.name,
      icon: installation.server.icon,
      ownerId: installation.server.ownerId,
      channels: installation.server.channels,
      roles: installation.server.roles,
      memberCount: installation.server._count.members,
    });
  } catch (error) {
    logger.error('Failed to get guild', {
      error,
      botId: req.bot?.id,
      serverId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get guild' });
  }
};

/**
 * Get channel information
 * @route GET /api/v1/channels/:id
 */
export const getChannel = async (req: BotRequest, res: Response) => {
  try {
    const { id: channelId } = req.params;

    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: {
        server: {
          include: {
            botInstallations: {
              where: { botId: req.bot!.id },
            },
          },
        },
      },
    });

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    if (channel.server.botInstallations.length === 0) {
      return res.status(403).json({ error: 'Bot not installed in this server' });
    }

    res.json({
      id: channel.id,
      name: channel.name,
      type: channel.type,
      serverId: channel.serverId,
      position: channel.position,
    });
  } catch (error) {
    logger.error('Failed to get channel', {
      error,
      botId: req.bot?.id,
      channelId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get channel' });
  }
};

/**
 * Respond to an interaction (slash command, button, etc.)
 * @route POST /api/v1/interactions/:id/callback
 */
export const interactionCallback = async (req: BotRequest, res: Response) => {
  try {
    const { id: interactionId } = req.params;
    const { type, data } = req.body;

    // Interaction types:
    // 1 - Pong
    // 4 - Channel message with source
    // 5 - Deferred channel message with source
    // 7 - Update message

    if (!type || !data) {
      return res.status(400).json({ error: 'Invalid interaction response' });
    }

    logger.info('Interaction callback received', {
      botId: req.bot!.id,
      interactionId,
      type,
    });

    // For now, just acknowledge the interaction
    // In a full implementation, this would handle the interaction properly
    res.json({ success: true });
  } catch (error) {
    logger.error('Failed to handle interaction callback', {
      error,
      botId: req.bot?.id,
      interactionId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to handle interaction' });
  }
};
