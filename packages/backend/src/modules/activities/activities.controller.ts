import { Request, Response } from 'express';
import prisma from '../../config/database.js';
import { ActivityType } from '@prisma/client';
import axios from 'axios';
import { logger } from '../../utils/logger.js';

// Set current activity
export const setActivity = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { type, name, details, state, largeImage, smallImage } = req.body;

    if (!type || !name) {
      return res.status(400).json({ error: 'Type and name are required' });
    }

    // Validate activity type
    if (!Object.values(ActivityType).includes(type)) {
      return res.status(400).json({ error: 'Invalid activity type' });
    }

    // Clear existing activities for this user
    await prisma.activity.deleteMany({
      where: { userId }
    });

    // Create new activity
    const activity = await prisma.activity.create({
      data: {
        userId,
        type,
        name,
        details,
        state,
        largeImage,
        smallImage,
        startTime: new Date()
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        }
      }
    });

    // Broadcast activity update via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.emit('activity:update', {
        userId,
        activity: {
          id: activity.id,
          type: activity.type,
          name: activity.name,
          details: activity.details,
          state: activity.state,
          largeImage: activity.largeImage,
          smallImage: activity.smallImage,
          startTime: activity.startTime
        }
      });
    }

    res.json(activity);
  } catch (error) {
    logger.error('Failed to set activity', { error, userId: (req as any).user?.id });
    res.status(500).json({ error: 'Failed to set activity' });
  }
};

// Clear current activity
export const clearActivity = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    await prisma.activity.deleteMany({
      where: { userId }
    });

    // Broadcast activity clear via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.emit('activity:update', {
        userId,
        activity: null
      });
    }

    res.json({ message: 'Activity cleared' });
  } catch (error) {
    logger.error('Failed to clear activity', { error, userId: (req as any).user?.id });
    res.status(500).json({ error: 'Failed to clear activity' });
  }
};

// Get user's current activity
export const getUserActivity = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const activity = await prisma.activity.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    res.json(activity);
  } catch (error) {
    logger.error('Failed to get user activity', { error, userId: req.params.userId });
    res.status(500).json({ error: 'Failed to get user activity' });
  }
};

// Get activity history
export const getActivityHistory = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const limit = parseInt(req.query.limit as string) || 50;

    const activities = await prisma.activity.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit
    });

    res.json(activities);
  } catch (error) {
    logger.error('Failed to get activity history', { error, userId: (req as any).user?.id });
    res.status(500).json({ error: 'Failed to get activity history' });
  }
};

// Spotify OAuth callback
export const spotifyCallback = async (req: Request, res: Response) => {
  try {
    const { code } = req.query;

    if (!code) {
      return res.status(400).json({ error: 'Authorization code required' });
    }

    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    const redirectUri = `${process.env.BACKEND_URL}/api/activities/spotify/callback`;

    if (!clientId || !clientSecret) {
      return res.status(500).json({ error: 'Spotify credentials not configured' });
    }

    // Exchange code for tokens
    const response = await axios.post('https://accounts.spotify.com/api/token',
      new URLSearchParams({
        grant_type: 'authorization_code',
        code: code as string,
        redirect_uri: redirectUri
      }), {
        headers: {
          'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    const { access_token, refresh_token, expires_in } = response.data;

    // Redirect to frontend with tokens
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/settings/connections?spotify_access_token=${access_token}&spotify_refresh_token=${refresh_token}&spotify_expires_in=${expires_in}`);
  } catch (error) {
    logger.error('Spotify callback failed', { error });
    res.status(500).json({ error: 'Failed to connect Spotify' });
  }
};

// Connect Spotify
export const connectSpotify = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { accessToken, refreshToken, expiresIn } = req.body;

    if (!accessToken || !refreshToken || !expiresIn) {
      return res.status(400).json({ error: 'Missing required Spotify tokens' });
    }

    const expiresAt = new Date(Date.now() + expiresIn * 1000);

    await prisma.spotifyConnection.upsert({
      where: { userId },
      update: {
        accessToken,
        refreshToken,
        expiresAt
      },
      create: {
        userId,
        accessToken,
        refreshToken,
        expiresAt
      }
    });

    res.json({ message: 'Spotify connected successfully' });
  } catch (error) {
    logger.error('Failed to connect Spotify', { error, userId: (req as any).user?.id });
    res.status(500).json({ error: 'Failed to connect Spotify' });
  }
};

// Disconnect Spotify
export const disconnectSpotify = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    await prisma.spotifyConnection.delete({
      where: { userId }
    }).catch(() => {
      // Ignore if connection doesn't exist
    });

    // Clear any Spotify activities
    await prisma.activity.deleteMany({
      where: {
        userId,
        type: ActivityType.LISTENING
      }
    });

    res.json({ message: 'Spotify disconnected successfully' });
  } catch (error) {
    logger.error('Failed to disconnect Spotify', { error, userId: (req as any).user?.id });
    res.status(500).json({ error: 'Failed to disconnect Spotify' });
  }
};

// Get Spotify connection status
export const getSpotifyStatus = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const connection = await prisma.spotifyConnection.findUnique({
      where: { userId },
      select: {
        id: true,
        createdAt: true,
        expiresAt: true
      }
    });

    res.json({
      connected: !!connection,
      connection
    });
  } catch (error) {
    logger.error('Failed to get Spotify status', { error, userId: (req as any).user?.id });
    res.status(500).json({ error: 'Failed to get Spotify status' });
  }
};
