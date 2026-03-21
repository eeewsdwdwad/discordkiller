import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

/**
 * Get active voice sessions for a channel
 */
export const getChannelVoiceSessions = async (req: AuthRequest, res: Response) => {
  try {
    const { channelId } = req.params;

    // Verify channel exists and is a voice channel
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: {
        server: {
          include: {
            members: {
              where: { userId: req.user!.userId },
            },
          },
        },
      },
    });

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    if (channel.type !== 'VOICE') {
      return res.status(400).json({ error: 'Channel is not a voice channel' });
    }

    if (channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get active voice sessions (where leftAt is null)
    const sessions = await prisma.voiceSession.findMany({
      where: {
        channelId,
        leftAt: null,
      },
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
      orderBy: {
        joinedAt: 'asc',
      },
    });

    res.json(sessions);
  } catch (error) {
    logger.error('Failed to get voice sessions', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      channelId: req.params.channelId,
    });
    res.status(500).json({ error: 'Failed to get voice sessions' });
  }
};

/**
 * Join a voice channel
 */
export const joinVoiceChannel = async (req: AuthRequest, res: Response) => {
  try {
    const { channelId } = req.params;
    const userId = req.user!.userId;

    // Verify channel exists and is a voice channel
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: {
        server: {
          include: {
            members: {
              where: { userId },
            },
          },
        },
      },
    });

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    if (channel.type !== 'VOICE') {
      return res.status(400).json({ error: 'Channel is not a voice channel' });
    }

    if (channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Check if user already has an active session in this channel
    const existingSession = await prisma.voiceSession.findFirst({
      where: {
        channelId,
        userId,
        leftAt: null,
      },
    });

    if (existingSession) {
      return res.json(existingSession);
    }

    // Close any other active sessions for this user
    await prisma.voiceSession.updateMany({
      where: {
        userId,
        leftAt: null,
      },
      data: {
        leftAt: new Date(),
      },
    });

    // Create new voice session
    const session = await prisma.voiceSession.create({
      data: {
        channelId,
        userId,
      },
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
    });

    res.status(201).json(session);
  } catch (error) {
    logger.error('Failed to join voice channel', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      channelId: req.params.channelId,
    });
    res.status(500).json({ error: 'Failed to join voice channel' });
  }
};

/**
 * Leave a voice channel
 */
export const leaveVoiceChannel = async (req: AuthRequest, res: Response) => {
  try {
    const { channelId } = req.params;
    const userId = req.user!.userId;

    // Find and close active session
    const session = await prisma.voiceSession.findFirst({
      where: {
        channelId,
        userId,
        leftAt: null,
      },
    });

    if (!session) {
      return res.status(404).json({ error: 'No active voice session found' });
    }

    await prisma.voiceSession.update({
      where: { id: session.id },
      data: { leftAt: new Date() },
    });

    res.json({ message: 'Left voice channel successfully' });
  } catch (error) {
    logger.error('Failed to leave voice channel', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      channelId: req.params.channelId,
    });
    res.status(500).json({ error: 'Failed to leave voice channel' });
  }
};
