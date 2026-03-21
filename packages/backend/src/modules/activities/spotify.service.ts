import axios from 'axios';
import prisma from '../../config/database.js';
import { ActivityType } from '@prisma/client';
import { Server as SocketServer } from 'socket.io';
import { logger } from '../../utils/logger.js';

export class SpotifyService {
  private io: SocketServer;
  private pollInterval: NodeJS.Timeout | null = null;

  constructor(io: SocketServer) {
    this.io = io;
  }

  // Start polling Spotify for all connected users
  startPolling(intervalMs: number = 30000) {
    if (this.pollInterval) {
      return;
    }

    this.pollInterval = setInterval(async () => {
      await this.pollAllUsers();
    }, intervalMs);

    logger.info('Spotify polling started', { intervalMs });
  }

  // Stop polling
  stopPolling() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
      logger.info('Spotify polling stopped');
    }
  }

  // Poll all users with Spotify connections
  private async pollAllUsers() {
    try {
      const connections = await prisma.spotifyConnection.findMany({
        include: {
          user: true
        }
      });

      for (const connection of connections) {
        try {
          await this.updateUserActivity(connection.userId, connection);
        } catch (error) {
          console.error(`Error updating Spotify activity for user ${connection.userId}:`, error);
        }
      }
    } catch (error) {
      console.error('Error polling Spotify users:', error);
    }
  }

  // Update activity for a specific user
  private async updateUserActivity(userId: string, connection: any) {
    try {
      // Check if token is expired
      if (new Date() >= connection.expiresAt) {
        await this.refreshAccessToken(userId, connection.refreshToken);
        // Fetch updated connection
        const updatedConnection = await prisma.spotifyConnection.findUnique({
          where: { userId }
        });
        if (!updatedConnection) return;
        connection = updatedConnection;
      }

      // Get currently playing track
      const response = await axios.get('https://api.spotify.com/v1/me/player/currently-playing', {
        headers: {
          'Authorization': `Bearer ${connection.accessToken}`
        }
      });

      if (response.status === 204 || !response.data || !response.data.is_playing) {
        // Nothing playing, clear activity
        await prisma.activity.deleteMany({
          where: {
            userId,
            type: 'LISTENING'
          }
        });
        return;
      }

      const track = response.data.item;
      if (!track) return;

      const trackData = {
        name: track.name,
        artists: track.artists.map((a: any) => a.name),
        album: track.album.name,
        albumArt: track.album.images[0]?.url
      };

      await this.updateSpotifyActivity(userId, trackData);
    } catch (error: any) {
      if (error.response?.status === 401) {
        // Token invalid, try to refresh
        await this.refreshAccessToken(userId, connection.refreshToken);
      } else {
        throw error;
      }
    }
  }

  // Refresh Spotify access token
  private async refreshAccessToken(userId: string, refreshToken: string) {
    try {
      const clientId = process.env.SPOTIFY_CLIENT_ID;
      const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

      if (!clientId || !clientSecret) {
        throw new Error('Spotify credentials not configured');
      }

      const response = await axios.post('https://accounts.spotify.com/api/token',
        new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: refreshToken
        }), {
          headers: {
            'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      const { access_token, expires_in } = response.data;
      const expiresAt = new Date(Date.now() + expires_in * 1000);

      await prisma.spotifyConnection.update({
        where: { userId },
        data: {
          accessToken: access_token,
          expiresAt
        }
      });
    } catch (error) {
      console.error('Error refreshing Spotify token:', error);
      throw error;
    }
  }

  // Update activity from Spotify
  private async updateSpotifyActivity(userId: string, trackData: any) {
    try {
      // Clear existing activities
      await prisma.activity.deleteMany({
        where: { userId }
      });

      // Create Spotify activity
      const activity = await prisma.activity.create({
        data: {
          userId,
          type: ActivityType.LISTENING,
          name: trackData.name,
          details: trackData.artists.join(', '),
          state: trackData.album,
          largeImage: trackData.albumArt,
          smallImage: 'https://storage.googleapis.com/pr-newsroom-wp/1/2018/11/Spotify_Logo_RGB_Green.png',
          startTime: new Date()
        }
      });

      // Broadcast activity update
      this.io.emit('activity:update', {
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

      return activity;
    } catch (error) {
      console.error('Error updating Spotify activity:', error);
      throw error;
    }
  }

  // Get Spotify OAuth URL
  static getAuthUrl(redirectUri: string): string {
    const clientId = process.env.SPOTIFY_CLIENT_ID;
    if (!clientId) {
      throw new Error('Spotify client ID not configured');
    }

    const scopes = [
      'user-read-currently-playing',
      'user-read-playback-state'
    ];

    const params = new URLSearchParams({
      client_id: clientId,
      response_type: 'code',
      redirect_uri: redirectUri,
      scope: scopes.join(' ')
    });

    return `https://accounts.spotify.com/authorize?${params.toString()}`;
  }

  // Exchange authorization code for tokens
  static async exchangeCode(code: string, redirectUri: string) {
    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      throw new Error('Spotify credentials not configured');
    }

    const response = await axios.post('https://accounts.spotify.com/api/token',
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri
      }), {
        headers: {
          'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    return response.data;
  }
}
