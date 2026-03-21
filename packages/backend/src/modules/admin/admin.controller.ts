import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

/**
 * Get system statistics
 */
export const getSystemStats = async (req: AuthRequest, res: Response) => {
  try {
    const [
      totalUsers,
      totalServers,
      totalMessages,
      activeUsers,
      totalChannels,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.server.count(),
      prisma.message.count(),
      prisma.user.count({
        where: {
          status: { not: 'OFFLINE' },
        },
      }),
      prisma.channel.count(),
    ]);

    const stats = {
      totalUsers,
      totalServers,
      totalMessages,
      activeUsers,
      totalChannels,
      timestamp: new Date().toISOString(),
    };

    res.json(stats);
  } catch (error) {
    logger.error('Failed to get system stats', { error, correlationId: req.correlationId });
    res.status(500).json({ error: 'Failed to get system stats' });
  }
};

/**
 * Get all users with pagination
 */
export const getUsers = async (req: AuthRequest, res: Response) => {
  try {
    const page = Math.max(parseInt(req.query.page as string) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 50, 1), 100);
    const search = req.query.search as string;
    const status = req.query.status as string;

    const where: any = {};

    if (search) {
      where.OR = [
        { username: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status) {
      where.status = status;
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          username: true,
          avatar: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              serverMembers: true,
              messages: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    logger.error('Failed to get users', { error, correlationId: req.correlationId });
    res.status(500).json({ error: 'Failed to get users' });
  }
};

/**
 * Get user details
 */
export const getUserDetails = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        serverMembers: {
          include: {
            server: {
              select: {
                id: true,
                name: true,
                icon: true,
              },
            },
          },
        },
        _count: {
          select: {
            messages: true,
            ownedServers: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    logger.error('Failed to get user details', { error, correlationId: req.correlationId });
    res.status(500).json({ error: 'Failed to get user details' });
  }
};

/**
 * Delete user
 */
export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    if (id === req.user!.userId) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    await prisma.user.delete({
      where: { id },
    });

    logger.info(`User deleted by admin`, {
      adminId: req.user!.userId,
      deletedUserId: id,
      correlationId: req.correlationId,
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete user', { error, correlationId: req.correlationId });
    res.status(500).json({ error: 'Failed to delete user' });
  }
};

/**
 * Get all servers with pagination
 */
export const getServers = async (req: AuthRequest, res: Response) => {
  try {
    const page = Math.max(parseInt(req.query.page as string) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 50, 1), 100);
    const search = req.query.search as string;

    const where: any = {};

    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    const [servers, total] = await Promise.all([
      prisma.server.findMany({
        where,
        select: {
          id: true,
          name: true,
          icon: true,
          createdAt: true,
          owner: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
          _count: {
            select: {
              members: true,
              channels: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.server.count({ where }),
    ]);

    res.json({
      servers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    logger.error('Failed to get servers', { error, correlationId: req.correlationId });
    res.status(500).json({ error: 'Failed to get servers' });
  }
};

/**
 * Delete server
 */
export const deleteServer = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.server.delete({
      where: { id },
    });

    logger.info(`Server deleted by admin`, {
      adminId: req.user!.userId,
      deletedServerId: id,
      correlationId: req.correlationId,
    });

    res.json({ message: 'Server deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete server', { error, correlationId: req.correlationId });
    res.status(500).json({ error: 'Failed to delete server' });
  }
};

/**
 * Get audit logs
 */
export const getAuditLogs = async (req: AuthRequest, res: Response) => {
  try {
    const page = Math.max(parseInt(req.query.page as string) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 50, 1), 100);
    const action = req.query.action as string;
    const serverId = req.query.serverId as string;

    const where: any = {};

    if (action) {
      where.action = action;
    }

    if (serverId) {
      where.serverId = serverId;
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
          server: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.auditLog.count({ where }),
    ]);

    res.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    logger.error('Failed to get audit logs', { error, correlationId: req.correlationId });
    res.status(500).json({ error: 'Failed to get audit logs' });
  }
};
