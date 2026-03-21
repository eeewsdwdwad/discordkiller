import { Response } from 'express';
import { createServerSchema, updateServerSchema } from '@nexus/shared';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';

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
    console.error('Create server error:', error);
    res.status(500).json({ error: 'Failed to create server' });
  }
};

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
    console.error('Get user servers error:', error);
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
    console.error('Get server by ID error:', error);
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
    console.error('Update server error:', error);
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
    console.error('Delete server error:', error);
    res.status(500).json({ error: 'Failed to delete server' });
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
    console.error('Get server by ID error:', error);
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
    console.error('Update server error:', error);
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
    console.error('Delete server error:', error);
    res.status(500).json({ error: 'Failed to delete server' });
  }
};
