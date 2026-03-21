import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

// Add or update note for a user
export const upsertUserNote = async (req: AuthRequest, res: Response) => {
  try {
    const { id: targetId } = req.params;
    const { note } = req.body;
    const userId = req.user!.userId;

    if (!note || typeof note !== 'string' || note.trim().length === 0) {
      return res.status(400).json({ error: 'Note content is required' });
    }

    if (note.length > 10000) {
      return res.status(400).json({ error: 'Note is too long (max 10000 characters)' });
    }

    if (userId === targetId) {
      return res.status(400).json({ error: 'Cannot add note to yourself' });
    }

    // Check if target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: targetId },
      select: { id: true },
    });

    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Upsert the note
    const userNote = await prisma.userNote.upsert({
      where: {
        userId_targetId: {
          userId,
          targetId,
        },
      },
      update: {
        note: note.trim(),
      },
      create: {
        userId,
        targetId,
        note: note.trim(),
      },
    });

    res.json(userNote);
  } catch (error) {
    logger.error('Failed to upsert user note', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      targetId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to save note' });
  }
};

// Get note for a specific user
export const getUserNote = async (req: AuthRequest, res: Response) => {
  try {
    const { id: targetId } = req.params;
    const userId = req.user!.userId;

    const userNote = await prisma.userNote.findUnique({
      where: {
        userId_targetId: {
          userId,
          targetId,
        },
      },
    });

    if (!userNote) {
      return res.status(404).json({ error: 'Note not found' });
    }

    res.json(userNote);
  } catch (error) {
    logger.error('Failed to get user note', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      targetId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get note' });
  }
};

// Delete note for a user
export const deleteUserNote = async (req: AuthRequest, res: Response) => {
  try {
    const { id: targetId } = req.params;
    const userId = req.user!.userId;

    const userNote = await prisma.userNote.findUnique({
      where: {
        userId_targetId: {
          userId,
          targetId,
        },
      },
    });

    if (!userNote) {
      return res.status(404).json({ error: 'Note not found' });
    }

    await prisma.userNote.delete({
      where: {
        userId_targetId: {
          userId,
          targetId,
        },
      },
    });

    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete user note', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      targetId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to delete note' });
  }
};

// Get all notes created by the current user
export const getAllUserNotes = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const notes = await prisma.userNote.findMany({
      where: { userId },
      include: {
        target: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    res.json(notes);
  } catch (error) {
    logger.error('Failed to get all user notes', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get notes' });
  }
};
