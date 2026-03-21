import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

/**
 * Create a template from an existing server
 */
export const createTemplate = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId, name, description, category, icon, banner, isPublic } = req.body;

    // Verify user owns the server
    const server = await prisma.server.findFirst({
      where: {
        id: serverId,
        ownerId: req.user!.userId,
      },
      include: {
        channels: {
          select: {
            id: true,
            name: true,
            type: true,
            position: true,
            categoryId: true,
          },
        },
        roles: {
          select: {
            id: true,
            name: true,
            permissions: true,
            color: true,
            position: true,
          },
        },
      },
    });

    if (!server) {
      return res.status(404).json({ error: 'Server not found or unauthorized' });
    }

    // Create template data structure
    const templateData = {
      channels: server.channels,
      roles: server.roles,
      serverName: server.name,
      serverIcon: server.icon,
    };

    const template = await prisma.serverTemplate.create({
      data: {
        name,
        description,
        category,
        icon: icon || server.icon,
        banner,
        creatorId: req.user!.userId,
        public: isPublic || false,
        data: templateData,
      },
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    logger.info(`Template created: ${template.id} by user ${req.user!.userId}`);
    res.status(201).json(template);
  } catch (error) {
    logger.error('Error creating template:', error);
    res.status(500).json({ error: 'Failed to create template' });
  }
};

/**
 * Get all public templates with filtering
 */
export const getTemplates = async (req: AuthRequest, res: Response) => {
  try {
    const { category, search, sort = 'popular' } = req.query;

    const where: any = { public: true };

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    let orderBy: any = {};
    switch (sort) {
      case 'popular':
        orderBy = { uses: 'desc' };
        break;
      case 'rating':
        orderBy = { rating: 'desc' };
        break;
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      default:
        orderBy = { uses: 'desc' };
    }

    const templates = await prisma.serverTemplate.findMany({
      where,
      orderBy,
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            reviews: true,
          },
        },
      },
    });

    res.json(templates);
  } catch (error) {
    logger.error('Error fetching templates:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
};

/**
 * Get template details
 */
export const getTemplate = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const template = await prisma.serverTemplate.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Check if template is public or user is the creator
    if (!template.public && template.creatorId !== req.user!.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(template);
  } catch (error) {
    logger.error('Error fetching template:', error);
    res.status(500).json({ error: 'Failed to fetch template' });
  }
};

/**
 * Apply template to a new server
 */
export const applyTemplate = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { serverName, serverIcon } = req.body;

    const template = await prisma.serverTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    if (!template.public && template.creatorId !== req.user!.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const templateData = template.data as any;

    // Create server with template structure
    const server = await prisma.server.create({
      data: {
        name: serverName || templateData.serverName,
        icon: serverIcon || templateData.serverIcon,
        ownerId: req.user!.userId,
        members: {
          create: {
            userId: req.user!.userId,
            role: 'OWNER',
          },
        },
        channels: {
          create: templateData.channels.map((channel: any) => ({
            name: channel.name,
            type: channel.type,
            position: channel.position,
            categoryId: channel.categoryId,
          })),
        },
        roles: {
          create: templateData.roles.map((role: any) => ({
            name: role.name,
            permissions: role.permissions,
            color: role.color,
            position: role.position,
          })),
        },
      },
      include: {
        channels: true,
        roles: true,
        members: true,
      },
    });

    // Increment template uses
    await prisma.serverTemplate.update({
      where: { id },
      data: { uses: { increment: 1 } },
    });

    logger.info(`Template ${id} applied to server ${server.id}`);
    res.status(201).json(server);
  } catch (error) {
    logger.error('Error applying template:', error);
    res.status(500).json({ error: 'Failed to apply template' });
  }
};

/**
 * Update template
 */
export const updateTemplate = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, category, icon, banner, isPublic } = req.body;

    const template = await prisma.serverTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    if (template.creatorId !== req.user!.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const updated = await prisma.serverTemplate.update({
      where: { id },
      data: {
        name,
        description,
        category,
        icon,
        banner,
        public: isPublic,
      },
    });

    res.json(updated);
  } catch (error) {
    logger.error('Error updating template:', error);
    res.status(500).json({ error: 'Failed to update template' });
  }
};

/**
 * Delete template
 */
export const deleteTemplate = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const template = await prisma.serverTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    if (template.creatorId !== req.user!.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await prisma.serverTemplate.delete({
      where: { id },
    });

    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    logger.error('Error deleting template:', error);
    res.status(500).json({ error: 'Failed to delete template' });
  }
};

/**
 * Add review to template
 */
export const addReview = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const template = await prisma.serverTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Check if user already reviewed
    const existingReview = await prisma.templateReview.findUnique({
      where: {
        templateId_userId: {
          templateId: id,
          userId: req.user!.userId,
        },
      },
    });

    if (existingReview) {
      return res.status(400).json({ error: 'You have already reviewed this template' });
    }

    const review = await prisma.templateReview.create({
      data: {
        templateId: id,
        userId: req.user!.userId,
        rating,
        comment,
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

    // Update template average rating
    const reviews = await prisma.templateReview.findMany({
      where: { templateId: id },
    });

    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await prisma.serverTemplate.update({
      where: { id },
      data: { rating: avgRating },
    });

    res.status(201).json(review);
  } catch (error) {
    logger.error('Error adding review:', error);
    res.status(500).json({ error: 'Failed to add review' });
  }
};

/**
 * Get template reviews
 */
export const getReviews = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const reviews = await prisma.templateReview.findMany({
      where: { templateId: id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(reviews);
  } catch (error) {
    logger.error('Error fetching reviews:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
};
