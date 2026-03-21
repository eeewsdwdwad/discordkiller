import { Response } from 'express';
import { createChannelSchema, updateChannelSchema } from '@nexus/shared';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';

/**
 * Create a new channel in a server.
 * Only server owners and admins can create channels.
 *
 * @route POST /api/servers/:serverId/channels
 * @param req - Authenticated request with serverId param and channel data
 * @param res - Express response object
 * @returns Created channel object
 * @requires Authentication and ADMIN/OWNER role
 *
 * @example
 * Request body:
 * {
 *   "name": "general-chat",
 *   "type": "TEXT",
 *   "categoryId": "uuid" // optional
 * }
 *
 * Response (201):
 * {
 *   "id": "uuid",
 *   "serverId": "uuid",
 *   "name": "general-chat",
 *   "type": "TEXT",
 *   "position": 0
 * }
 */
export const createChannel = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.params;
    const data = createChannelSchema.parse(req.body);

    // Check if user is admin or owner
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId: req.user!.userId,
        role: {
          in: ['OWNER', 'ADMIN'],
        },
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Only admins and owners can create channels' });
    }

    // Get the highest position for new channel
    const highestPosition = await prisma.channel.findFirst({
      where: { serverId },
      orderBy: { position: 'desc' },
      select: { position: true },
    });

    const channel = await prisma.channel.create({
      data: {
        name: data.name,
        type: data.type,
        serverId,
        categoryId: data.categoryId,
        position: (highestPosition?.position ?? -1) + 1,
      },
    });

    res.status(201).json(channel);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error('Create channel error:', error);
    res.status(500).json({ error: 'Failed to create channel' });
  }
};

/**
 * Get all channels in a server.
 * Returns channels ordered by position.
 *
 * @route GET /api/servers/:serverId/channels
 * @param req - Authenticated request with serverId param
 * @param res - Express response object
 * @returns Array of channel objects
 * @requires Authentication and server membership
 *
 * @example
 * Response (200):
 * [
 *   {
 *     "id": "uuid",
 *     "serverId": "uuid",
 *     "name": "general",
 *     "type": "TEXT",
 *     "position": 0
 *   }
 * ]
 */
export const getServerChannels = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.params;

    // Check if user is a member
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId: req.user!.userId,
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const channels = await prisma.channel.findMany({
      where: { serverId },
      orderBy: [
        { position: 'asc' },
        { createdAt: 'asc' },
      ],
    });

    res.json(channels);
  } catch (error) {
    console.error('Get server channels error:', error);
    res.status(500).json({ error: 'Failed to get channels' });
  }
};

export const updateChannel = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateChannelSchema.parse(req.body);

    // Get channel to check server membership
    const channel = await prisma.channel.findUnique({
      where: { id },
      select: { serverId: true },
    });

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    // Check if user is admin or owner
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId: channel.serverId,
        userId: req.user!.userId,
        role: {
          in: ['OWNER', 'ADMIN'],
        },
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Only admins and owners can update channels' });
    }

    const updatedChannel = await prisma.channel.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.position !== undefined && { position: data.position }),
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
      },
    });

    res.json(updatedChannel);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error('Update channel error:', error);
    res.status(500).json({ error: 'Failed to update channel' });
  }
};

export const deleteChannel = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Get channel to check server membership
    const channel = await prisma.channel.findUnique({
      where: { id },
      select: { serverId: true, name: true },
    });

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    // Check if user is admin or owner
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId: channel.serverId,
        userId: req.user!.userId,
        role: {
          in: ['OWNER', 'ADMIN'],
        },
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Only admins and owners can delete channels' });
    }

    // Check if this is the last channel
    const channelCount = await prisma.channel.count({
      where: { serverId: channel.serverId },
    });

    if (channelCount <= 1) {
      return res.status(400).json({ error: 'Cannot delete the last channel in a server' });
    }

    await prisma.channel.delete({
      where: { id },
    });

    res.json({ message: 'Channel deleted successfully' });
  } catch (error) {
    console.error('Delete channel error:', error);
    res.status(500).json({ error: 'Failed to delete channel' });
  }
};
