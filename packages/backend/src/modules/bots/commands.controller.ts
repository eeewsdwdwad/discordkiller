import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';
import { executeCommandSchema } from '@nexus/shared';

/**
 * Get available slash commands for a channel
 * @route GET /api/channels/:channelId/commands
 */
export const getChannelCommands = async (req: AuthRequest, res: Response) => {
  try {
    const { channelId } = req.params;

    // Verify user has access to channel
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: {
        server: {
          include: {
            members: {
              where: { userId: req.user!.userId },
            },
            botInstallations: {
              include: {
                bot: {
                  include: {
                    commands: true,
                  },
                },
              },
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

    // Collect all commands from installed bots
    const commands = channel.server.botInstallations.flatMap(
      (installation) => installation.bot.commands.map(cmd => ({
        ...cmd,
        botName: installation.bot.name,
        botAvatar: installation.bot.avatar,
      }))
    );

    res.json(commands);
  } catch (error) {
    logger.error('Failed to get channel commands', {
      error,
      channelId: req.params.channelId,
      correlationId: req.correlationId,
    });
    res.status(500).json({ error: 'Failed to get commands' });
  }
};

/**
 * Execute a slash command
 * @route POST /api/commands/execute
 */
export const executeCommand = async (req: AuthRequest, res: Response) => {
  try {
    const validation = executeCommandSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors });
    }

    const { commandId, channelId, options } = validation.data;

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

    // Get command and verify bot is installed
    const command = await prisma.botCommand.findUnique({
      where: { id: commandId },
      include: {
        bot: {
          include: {
            installations: {
              where: { serverId: channel.serverId },
            },
          },
        },
      },
    });

    if (!command) {
      return res.status(404).json({ error: 'Command not found' });
    }

    if (command.bot.installations.length === 0) {
      return res.status(403).json({ error: 'Bot not installed in this server' });
    }

    // Create interaction record for tracking
    const interaction = {
      id: crypto.randomUUID(),
      type: 'slash_command',
      commandId,
      channelId,
      userId: req.user!.userId,
      options,
      timestamp: new Date(),
    };

    // Emit interaction event via WebSocket for bot to handle
    const io = req.app.get('io');
    if (io) {
      io.to(`bot:${command.botId}`).emit('interaction:create', interaction);
    }

    logger.info('Slash command executed', {
      commandId,
      commandName: command.name,
      botId: command.botId,
      channelId,
      userId: req.user!.userId,
      correlationId: req.correlationId,
    });

    // Return acknowledgment (bot will respond via webhook/API)
    res.json({
      success: true,
      interactionId: interaction.id,
      message: `Command /${command.name} executed`,
    });
  } catch (error) {
    logger.error('Failed to execute command', {
      error,
      correlationId: req.correlationId,
    });
    res.status(500).json({ error: 'Failed to execute command' });
  }
};
