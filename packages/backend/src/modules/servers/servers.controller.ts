import { Response } from 'express';
import { createServerSchema, updateServerSchema } from '@nexus/shared';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

/**
 * Create a new server.
 * Automatically creates the user as owner and adds a default "general" channel.
 *
 * @route POST /api/servers
 * @param req - Authenticated request with server data
 * @param res - Express response object
 * @returns Created server with channels and members
 * @requires Authentication
 *
 * @example
 * Request body:
 * {
 *   "name": "My Server",
 *   "icon": "data:image/png;base64,..." // optional
 * }
 *
 * Response (201):
 * {
 *   "id": "uuid",
 *   "name": "My Server",
 *   "icon": "url",
 *   "ownerId": "uuid",
 *   "channels": [
 *     { "id": "uuid", "name": "general", "type": "TEXT" }
 *   ],
 *   "members": [
 *     { "userId": "uuid", "role": "OWNER" }
 *   ]
 * }
 */
export const createServer = async (req: AuthRequest, res: Response) => {
  try {
    const data = createServerSchema.parse(req.body);

    const server = await prisma.server.create({
      data: {
        name: data.name,
        icon: data.icon,
        ownerId: req.user!.userId,
        members: {
          create: {
            userId: req.user!.userId,
            role: 'OWNER',
          },
        },
        channels: {
          create: {
            name: 'general',
            type: 'TEXT',
            position: 0,
          },
        },
      },
      include: {
        channels: true,
        members: {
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
      },
    });

    res.status(201).json(server);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to create server', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      serverName: req.body.name,
    });
    res.status(500).json({ error: 'Failed to create server' });
  }
};

/**
 * Get all servers the authenticated user is a member of.
 * Includes channels and member information for each server.
 *
 * @route GET /api/servers
 * @param req - Authenticated request
 * @param res - Express response object
 * @returns Array of server objects with channels and members
 * @requires Authentication
 *
 * @example
 * Response (200):
 * [
 *   {
 *     "id": "uuid",
 *     "name": "My Server",
 *     "icon": "url",
 *     "ownerId": "uuid",
 *     "channels": [...],
 *     "members": [...]
 *   }
 * ]
 */
export const getUserServers = async (req: AuthRequest, res: Response) => {
  try {
    const servers = await prisma.server.findMany({
      where: {
        members: {
          some: {
            userId: req.user!.userId,
          },
        },
      },
      include: {
        channels: {
          orderBy: {
            position: 'asc',
          },
        },
        members: {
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
        owner: {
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

    res.json(servers);
  } catch (error) {
    logger.error('Failed to get user servers', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get servers' });
  }
};

export const getServerById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const server = await prisma.server.findUnique({
      where: { id },
      include: {
        channels: {
          orderBy: {
            position: 'asc',
          },
        },
        members: {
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
        owner: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    if (!server) {
      return res.status(404).json({ error: 'Server not found' });
    }

    // Check if user is a member
    const isMember = server.members.some(
      (member) => member.userId === req.user!.userId
    );

    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(server);
  } catch (error) {
    logger.error('Failed to get server by ID', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      serverId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get server' });
  }
};

export const updateServer = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateServerSchema.parse(req.body);

    // Check if user is owner or admin
    const serverMember = await prisma.serverMember.findFirst({
      where: {
        serverId: id,
        userId: req.user!.userId,
        role: {
          in: ['OWNER', 'ADMIN'],
        },
      },
    });

    if (!serverMember) {
      return res.status(403).json({ error: 'Only server owner or admin can update server' });
    }

    const server = await prisma.server.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.icon !== undefined && { icon: data.icon }),
      },
      include: {
        channels: {
          orderBy: {
            position: 'asc',
          },
        },
        members: {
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
        owner: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    res.json(server);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to update server', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      serverId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to update server' });
  }
};

export const deleteServer = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Check if user is owner
    const server = await prisma.server.findUnique({
      where: { id },
      select: {
        ownerId: true,
      },
    });

    if (!server) {
      return res.status(404).json({ error: 'Server not found' });
    }

    if (server.ownerId !== req.user!.userId) {
      return res.status(403).json({ error: 'Only server owner can delete server' });
    }

    await prisma.server.delete({
      where: { id },
    });

    res.json({ message: 'Server deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete server', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      serverId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to delete server' });
  }
};

export const checkVanityUrl = async (req: AuthRequest, res: Response) => {
  try {
    const data = checkVanityUrlSchema.parse(req.body);

    const existingServer = await prisma.server.findUnique({
      where: { vanityUrl: data.vanityUrl },
      select: { id: true },
    });

    res.json({ available: !existingServer });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to check vanity URL', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to check vanity URL' });
  }
};

export const getServerByVanityUrl = async (req: AuthRequest, res: Response) => {
  try {
    const { vanityUrl } = req.params;

    const server = await prisma.server.findUnique({
      where: { vanityUrl },
      select: {
        id: true,
        name: true,
        icon: true,
        vanityUrl: true,
        members: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!server) {
      return res.status(404).json({ error: 'Server not found' });
    }

    res.json({
      id: server.id,
      name: server.name,
      icon: server.icon,
      vanityUrl: server.vanityUrl,
      memberCount: server.members.length,
    });
  } catch (error) {
    logger.error('Failed to get server by vanity URL', {
      error,
      correlationId: req.correlationId,
      vanityUrl: req.params.vanityUrl,
    });
    res.status(500).json({ error: 'Failed to get server' });
  }
};


