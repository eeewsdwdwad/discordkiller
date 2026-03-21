import { Request, Response } from 'express';
import { createProfileGroupSchema, updateProfileGroupSchema } from '@nexus/shared';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';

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
    console.error('List groups error:', error);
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
    console.error('Create group error:', error);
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
    console.error('Update group error:', error);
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
    console.error('Delete group error:', error);
    res.status(500).json({ error: 'Failed to delete group' });
  }
};
