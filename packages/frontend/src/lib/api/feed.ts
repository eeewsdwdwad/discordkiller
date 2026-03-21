import api from '../api';

export interface ActivityFeedItem {
  id: string;
  type: 'message' | 'join' | 'channel_create' | 'server_update';
  userId: string;
  username: string;
  userAvatar: string | null;
  serverId: string;
  serverName: string;
  channelId?: string;
  channelName?: string;
  content?: string;
  timestamp: string;
}

export const feedApi = {
  // Get activity feed
  getActivityFeed: async (limit: number = 20) => {
    const response = await api.get<ActivityFeedItem[]>('/feed', {
      params: { limit },
    });
    return response.data;
  },
};
