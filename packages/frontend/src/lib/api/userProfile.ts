import api from '../api';
import { User } from '@nexus/shared';

export interface UserProfileData extends User {
  memberSince?: string;
  mutualServers?: number;
  mutualFriends?: number;
  roles?: Array<{
    id: string;
    name: string;
    color?: string;
  }>;
  friendshipStatus?: 'none' | 'pending_sent' | 'pending_received' | 'friends' | 'blocked';
}

export const userProfileApi = {
  // Get user profile with additional metadata
  getUserProfile: async (userId: string, serverId?: string): Promise<UserProfileData> => {
    const params = serverId ? { serverId } : {};
    const response = await api.get<UserProfileData>(`/users/${userId}/profile`, { params });
    return response.data;
  },

  // Get friendship status with a user
  getFriendshipStatus: async (userId: string): Promise<{ status: string }> => {
    const response = await api.get(`/friends/status/${userId}`);
    return response.data;
  },
};
