import { Response } from 'express';
import { z } from 'zod';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

const CATEGORIES = [
  'Gaming',
  'Technology',
  'Education',
  'Entertainment',
  'Music',
  'Art',
  'Science',
  'Community',
  'Other',
];

const createDiscoverySchema = z.object({
  description: z.string().min(10).max(500),
  category: z.enum([
    'Gaming',
    'Technology',
    'Education',
    'Entertainment',
    'Music',
    'Art',
    'Science',
    'Community',
    'Other',
  ]),
  tags: z.array(z.string()).min(1).max(10),
  banner: z.string().url().optional(),
});

const updateDiscoverySchema = z.object({
  description: z.string().min(10).max(500).optional(),
  category: z.enum([
    'Gaming',
    'Technology',
    'Education',
    'Entertainment',
    'Music',
    'Art',
    'Science',
    'Community',
    'Other',
  ]).optional(),
  tags: z.array(z.string()).min(1).max(10).optional(),
  banner: z.string().url().optional().nullable(),
});

/**
 * Get list of public servers with filters
 * @route GET /api/discovery/servers
 */
export const getDiscoveryServers = async (req: AuthRequest, res: Response) => {
  try {
    const {
      category,
      tags,
      search,
      verified,
      minMembers,
      maxMembers,
      page = '1',
      limit = '20',
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = Math.min(parseInt(limit as string), 50);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};

    if (category) {
      where.category = category;
    }

    if (verified === 'true') {
      where.verified = true;
    }

    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : [tags];
      where.tags = {
        hasSome: tagArray,
      };
    }

    if (minMembers || maxMembers) {
      where.memberCount = {};
      if (minMembers) where.memberCount.gte = parseInt(minMembers as string);
      if (maxMembers) where.memberCount.lte = parseInt(maxMembers as string);
    }

    if (search) {
      where.OR = [
        { server: { name: { contains: search as string, mode: 'insensitive' } } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const [discoveries, total] = await Promise.all([
      prisma.serverDiscovery.findMany({
        where,
        include: {
          server: {
            select: {
              id: true,
              name: true,
              icon: true,
              createdAt: true,
            },
          },
        },
        orderBy: [
          { featured: 'desc' },
          { verified: 'desc' },
          { memberCount: 'desc' },
        ],
        skip,
        take: limitNum,
      }),
      prisma.serverDiscovery.count({ where }),
    ]);

    res.json({
      servers: discoveries,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    logger.error('Error fetching discovery servers:', error);
    res.status(500).json({ error: 'Failed to fetch servers' });
  }
};
// Part 2 of discovery controller - additional endpoints

/**
 * Get server preview by ID
 * @route GET /api/discovery/servers/:serverId
 */
export const getServerPreview = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.params;

    const discovery = await prisma.serverDiscovery.findUnique({
      where: { serverId },
      include: {
        server: {
          select: {
            id: true,
            name: true,
            icon: true,
            createdAt: true,
            _count: {
              select: {
                members: true,
                channels: true,
              },
            },
          },
        },
      },
    });

    if (!discovery) {
      return res.status(404).json({ error: 'Server not found in discovery' });
    }

    // Get online member count (users with status != OFFLINE)
    const onlineCount = await prisma.serverMember.count({
      where: {
        serverId,
        user: {
          status: {
            not: 'OFFLINE',
          },
        },
      },
    });

    res.json({
      ...discovery,
      onlineCount,
    });
  } catch (error) {
    logger.error('Error fetching server preview:', error);
    res.status(500).json({ error: 'Failed to fetch server preview' });
  }
};

/**
 * Submit server to discovery
 * @route POST /api/discovery/servers
 */
export const submitServerToDiscovery = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.body;
    const data = createDiscoverySchema.parse(req.body);

    // Check if user is server owner
    const server = await prisma.server.findFirst({
      where: {
        id: serverId,
        ownerId: req.user!.userId,
      },
      include: {
        _count: {
          select: {
            members: true,
          },
        },
      },
    });

    if (!server) {
      return res.status(404).json({ error: 'Server not found or you are not the owner' });
    }

    // Check if already in discovery
    const existing = await prisma.serverDiscovery.findUnique({
      where: { serverId },
    });

    if (existing) {
      return res.status(400).json({ error: 'Server already in discovery' });
    }

    const discovery = await prisma.serverDiscovery.create({
      data: {
        serverId,
        description: data.description,
        category: data.category,
        tags: data.tags,
        banner: data.banner,
        memberCount: server._count.members,
      },
      include: {
        server: {
          select: {
            id: true,
            name: true,
            icon: true,
          },
        },
      },
    });

    logger.info(`Server ${serverId} submitted to discovery by user ${req.user!.userId}`);
    res.status(201).json(discovery);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    logger.error('Error submitting server to discovery:', error);
    res.status(500).json({ error: 'Failed to submit server' });
  }
};
// Part 3 of discovery controller - update, delete, categories, trending

/**
 * Update discovery listing
 * @route PATCH /api/discovery/servers/:serverId
 */
export const updateDiscoveryListing = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.params;
    const data = updateDiscoverySchema.parse(req.body);

    // Check if user is server owner
    const server = await prisma.server.findFirst({
      where: {
        id: serverId,
        ownerId: req.user!.userId,
      },
    });

    if (!server) {
      return res.status(404).json({ error: 'Server not found or you are not the owner' });
    }

    const discovery = await prisma.serverDiscovery.update({
      where: { serverId },
      data,
      include: {
        server: {
          select: {
            id: true,
            name: true,
            icon: true,
          },
        },
      },
    });

    logger.info(`Discovery listing updated for server ${serverId}`);
    res.json(discovery);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    logger.error('Error updating discovery listing:', error);
    res.status(500).json({ error: 'Failed to update listing' });
  }
};

/**
 * Remove server from discovery
 * @route DELETE /api/discovery/servers/:serverId
 */
export const removeFromDiscovery = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.params;

    // Check if user is server owner
    const server = await prisma.server.findFirst({
      where: {
        id: serverId,
        ownerId: req.user!.userId,
      },
    });

    if (!server) {
      return res.status(404).json({ error: 'Server not found or you are not the owner' });
    }

    await prisma.serverDiscovery.delete({
      where: { serverId },
    });

    logger.info(`Server ${serverId} removed from discovery`);
    res.json({ message: 'Server removed from discovery' });
  } catch (error) {
    logger.error('Error removing server from discovery:', error);
    res.status(500).json({ error: 'Failed to remove server' });
  }
};

/**
 * Get available categories
 * @route GET /api/discovery/categories
 */
export const getCategories = async (req: AuthRequest, res: Response) => {
  try {
    const categoriesWithCounts = await prisma.serverDiscovery.groupBy({
      by: ['category'],
      _count: {
        category: true,
      },
    });

    const categories = CATEGORIES.map((name) => {
      const found = categoriesWithCounts.find((c) => c.category === name);
      return {
        name,
        count: found?._count.category || 0,
      };
    });

    res.json(categories);
  } catch (error) {
    logger.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};
// Part 4 of discovery controller - trending servers

/**
 * Get trending servers
 * @route GET /api/discovery/trending
 */
export const getTrendingServers = async (req: AuthRequest, res: Response) => {
  try {
    const { limit = '10' } = req.query;
    const limitNum = Math.min(parseInt(limit as string), 20);

    // Calculate trending based on recent member growth
    // Get servers with member count changes in the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Get all discovery servers
    const discoveries = await prisma.serverDiscovery.findMany({
      include: {
        server: {
          select: {
            id: true,
            name: true,
            icon: true,
            createdAt: true,
            _count: {
              select: {
                members: true,
              },
            },
            members: {
              where: {
                joinedAt: {
                  gte: sevenDaysAgo,
                },
              },
              select: {
                id: true,
              },
            },
          },
        },
      },
    });

    // Calculate trending score
    const trending = discoveries
      .map((discovery) => {
        const recentJoins = discovery.server.members.length;
        const totalMembers = discovery.server._count.members;
        const growthRate = totalMembers > 0 ? recentJoins / totalMembers : 0;

        // Trending score: recent joins * growth rate * (verified bonus) * (featured bonus)
        let score = recentJoins * (1 + growthRate);
        if (discovery.verified) score *= 1.5;
        if (discovery.featured) score *= 2;

        return {
          ...discovery,
          recentJoins,
          trendingScore: score,
        };
      })
      .sort((a, b) => b.trendingScore - a.trendingScore)
      .slice(0, limitNum)
      .map(({ server, ...discovery }) => ({
        ...discovery,
        server: {
          id: server.id,
          name: server.name,
          icon: server.icon,
          createdAt: server.createdAt,
        },
      }));

    res.json(trending);
  } catch (error) {
    logger.error('Error fetching trending servers:', error);
    res.status(500).json({ error: 'Failed to fetch trending servers' });
  }
};
