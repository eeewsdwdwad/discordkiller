import { Response } from 'express';
import { z } from 'zod';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

const createFolderSchema = z.object({
  name: z.string().min(1).max(100),
  color: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  position: z.number().int().min(0),
});

const updateFolderSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  position: z.number().int().min(0).optional(),
  collapsed: z.boolean().optional(),
  serverIds: z.array(z.string()).optional(),
});

const addServerSchema = z.object({
  serverId: z.string().uuid(),
});

export const createFolder = async (req: AuthRequest, res: Response) => {
  try {
    const data = createFolderSchema.parse(req.body);

    const folder = await prisma.serverFolder.create({
      data: {
        userId: req.user!.userId,
        name: data.name,
        color: data.color || '#5865F2',
        position: data.position,
        serverIds: [],
      },
    });

    res.status(201).json(folder);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to create folder', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to create folder' });
  }
};

export const getUserFolders = async (req: AuthRequest, res: Response) => {
  try {
    const folders = await prisma.serverFolder.findMany({
      where: {
        userId: req.user!.userId,
      },
      orderBy: {
        position: 'asc',
      },
    });

    res.json(folders);
  } catch (error) {
    logger.error('Failed to get user folders', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get folders' });
  }
};

export const updateFolder = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateFolderSchema.parse(req.body);

    // Check if folder belongs to user
    const folder = await prisma.serverFolder.findUnique({
      where: { id },
    });

    if (!folder) {
      return res.status(404).json({ error: 'Folder not found' });
    }

    if (folder.userId !== req.user!.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updatedFolder = await prisma.serverFolder.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.color && { color: data.color }),
        ...(data.position !== undefined && { position: data.position }),
        ...(data.collapsed !== undefined && { collapsed: data.collapsed }),
        ...(data.serverIds && { serverIds: data.serverIds }),
      },
    });

    res.json(updatedFolder);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to update folder', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      folderId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to update folder' });
  }
};

export const deleteFolder = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const folder = await prisma.serverFolder.findUnique({
      where: { id },
    });

    if (!folder) {
      return res.status(404).json({ error: 'Folder not found' });
    }

    if (folder.userId !== req.user!.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await prisma.serverFolder.delete({
      where: { id },
    });

    res.json({ message: 'Folder deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete folder', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      folderId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to delete folder' });
  }
};
