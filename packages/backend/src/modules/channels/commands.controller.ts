import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

/**
 * Get commands available in a channel
 */
export const getChannelCommands = async (req: AuthRequest, res: Response) => {
  try {
    const { channelId } = req.params;

    // Verify channel exists and user has access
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

    // Get server-wide commands and channel-specific commands
    const commands = await prisma.command.findMany({
      where: {
        OR: [
          { serverId: channel.serverId, channelId: null, enabled: true },
          { channelId: channelId, enabled: true },
        ],
      },
      orderBy: { name: 'asc' },
    });

    res.json(commands);
  } catch (error) {
    logger.error('Failed to get channel commands', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      channelId: req.params.channelId,
    });
    res.status(500).json({ error: 'Failed to get commands' });
  }
};

/**
 * Create a custom command
 */
export const createCommand = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId, channelId, name, description, options } = req.body;

    // Validate command name
    if (!name || !/^[a-z0-9_-]{1,32}$/.test(name)) {
      return res.status(400).json({
        error: 'Command name must be 1-32 characters and contain only lowercase letters, numbers, hyphens, and underscores',
      });
    }

    // Verify user has permission to create commands
    if (serverId) {
      const member = await prisma.serverMember.findFirst({
        where: {
          serverId,
          userId: req.user!.userId,
          role: { in: ['OWNER', 'ADMIN'] },
        },
      });

      if (!member) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }
    }

    const command = await prisma.command.create({
      data: {
        serverId: serverId || null,
        channelId: channelId || null,
        name,
        description,
        options: options || null,
        createdBy: req.user!.userId,
      },
    });

    res.status(201).json(command);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Command with this name already exists' });
    }
    logger.error('Failed to create command', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to create command' });
  }
};

/**
 * Update a command
 */
export const updateCommand = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { description, options, enabled } = req.body;

    const command = await prisma.command.findUnique({
      where: { id },
    });

    if (!command) {
      return res.status(404).json({ error: 'Command not found' });
    }

    // Verify user has permission
    if (command.serverId) {
      const member = await prisma.serverMember.findFirst({
        where: {
          serverId: command.serverId,
          userId: req.user!.userId,
          role: { in: ['OWNER', 'ADMIN'] },
        },
      });

      if (!member) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }
    }

    const updated = await prisma.command.update({
      where: { id },
      data: {
        ...(description !== undefined && { description }),
        ...(options !== undefined && { options }),
        ...(enabled !== undefined && { enabled }),
      },
    });

    res.json(updated);
  } catch (error) {
    logger.error('Failed to update command', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      commandId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to update command' });
  }
};

/**
 * Delete a command
 */
export const deleteCommand = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const command = await prisma.command.findUnique({
      where: { id },
    });

    if (!command) {
      return res.status(404).json({ error: 'Command not found' });
    }

    // Verify user has permission
    if (command.serverId) {
      const member = await prisma.serverMember.findFirst({
        where: {
          serverId: command.serverId,
          userId: req.user!.userId,
          role: { in: ['OWNER', 'ADMIN'] },
        },
      });

      if (!member) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }
    }

    await prisma.command.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error) {
    logger.error('Failed to delete command', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      commandId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to delete command' });
  }
};
