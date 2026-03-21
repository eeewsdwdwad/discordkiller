import { api } from '../lib/api';

export interface Activity {
  id: string;
  type: 'PLAYING' | 'STREAMING' | 'LISTENING' | 'WATCHING' | 'CUSTOM' | 'COMPETING';
  name: string;
  details?: string;
  state?: string;
  largeImage?: string;
  smallImage?: string;
  startTime?: string;
  createdAt: string;
}

export interface SetActivityData {
  type: Activity['type'];
  name: string;
  details?: string;
  state?: string;
  largeImage?: string;
  smallImage?: string;
}

export interface SpotifyConnection {
  id: string;
  createdAt: string;
  expiresAt: string;
}

export const activitiesApi = {
  // Set current activity
  setActivity: async (data: SetActivityData): Promise<Activity> => {
    const response = await api.post('/activities', data);
    return response.data;
  },

  // Clear current activity
  clearActivity: async (): Promise<void> => {
    await api.delete('/activities');
  },

  // Get user's current activity
  getUserActivity: async (userId: string): Promise<Activity | null> => {
    const response = await api.get(`/users/${userId}/activity`);
    return response.data;
  },

  // Get activity history
  getActivityHistory: async (limit: number = 50): Promise<Activity[]> => {
    const response = await api.get(`/activities/history?limit=${limit}`);
    return response.data;
  },

  // Spotify integration
  spotify: {
    // Get Spotify auth URL
    getAuthUrl: async (): Promise<string> => {
      const response = await api.get('/activities/spotify/auth');
      return response.data.authUrl;
    },

    // Connect Spotify
    connect: async (accessToken: string, refreshToken: string, expiresIn: number): Promise<void> => {
      await api.post('/activities/spotify/connect', {
        accessToken,
        refreshToken,
        expiresIn
      });
    },

    // Disconnect Spotify
    disconnect: async (): Promise<void> => {
      await api.delete('/activities/spotify/disconnect');
    },

    // Get connection status
    getStatus: async (): Promise<{ connected: boolean; connection?: SpotifyConnection }> => {
      const response = await api.get('/activities/spotify/status');
      return response.data;
    }
  }
};
