import { Request, Response } from 'express';
import { createProfileGroupSchema, updateProfileGroupSchema } from '@nexus/shared';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

export const listGroups = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const groups = await prisma.profileGroup.findMany({
      where: { userId },
      include: {
        _count: {
          select: { profiles: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(groups);
  } catch (error) {
    logger.error('Failed to list groups', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to list groups' });
  }
};

export const createGroup = async (req: AuthRequest, res: Response) => {
  try {
    const data = createProfileGroupSchema.parse(req.body);
    const userId = req.user!.userId;

    const group = await prisma.profileGroup.create({
      data: {
        ...data,
        userId,
      },
      include: {
        _count: {
          select: { profiles: true },
        },
      },
    });

    res.status(201).json(group);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to create group', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      groupName: req.body.name,
    });
    res.status(500).json({ error: 'Failed to create group' });
  }
};

export const updateGroup = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateProfileGroupSchema.parse(req.body);
    const userId = req.user!.userId;

    const existing = await prisma.profileGroup.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const group = await prisma.profileGroup.update({
      where: { id },
      data,
      include: {
        _count: {
          select: { profiles: true },
        },
      },
    });

    res.json(group);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to update group', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      groupId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to update group' });
  }
};

export const deleteGroup = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const existing = await prisma.profileGroup.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Group not found' });
    }

    await prisma.profileGroup.delete({ where: { id } });

    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete group', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      groupId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to delete group' });
  }
};
