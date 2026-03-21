import api from '../api';

export interface Friend {
  friendshipId: string;
  friend: {
    id: string;
    username: string;
    avatar: string | null;
    status: 'ONLINE' | 'OFFLINE' | 'IDLE' | 'DND';
    customStatus?: string;
    bio?: string;
  };
  since: string;
}

export interface FriendRequest {
  id: string;
  sender: {
    id: string;
    username: string;
    avatar: string | null;
    status: 'ONLINE' | 'OFFLINE' | 'IDLE' | 'DND';
    bio?: string;
  };
  createdAt: string;
}

export const friendsApi = {
  // Get all friends
  getFriends: async () => {
    const response = await api.get<Friend[]>('/friends');
    return response.data;
  },

  // Get online friends only
  getOnlineFriends: async () => {
    const response = await api.get<Friend[]>('/friends/online');
    return response.data;
  },

  // Get pending friend requests
  getPendingRequests: async () => {
    const response = await api.get<FriendRequest[]>('/friends/requests');
    return response.data;
  },

  // Send friend request
  sendFriendRequest: async (friendId: string) => {
    const response = await api.post('/friends/requests', { friendId });
    return response.data;
  },

  // Accept friend request
  acceptFriendRequest: async (requestId: string) => {
    const response = await api.post(`/friends/requests/${requestId}/accept`);
    return response.data;
  },

  // Decline friend request
  declineFriendRequest: async (requestId: string) => {
    const response = await api.post(`/friends/requests/${requestId}/decline`);
    return response.data;
  },

  // Remove friend
  removeFriend: async (friendshipId: string) => {
    const response = await api.delete(`/friends/${friendshipId}`);
    return response.data;
  },

  // Get friend suggestions
  getFriendSuggestions: async () => {
    const response = await api.get('/friends/suggestions');
    return response.data;
  },

  // Block user
  blockUser: async (userId: string) => {
    const response = await api.post(`/friends/block/${userId}`);
    return response.data;
  },

  // Unblock user
  unblockUser: async (userId: string) => {
    const response = await api.delete(`/friends/block/${userId}`);
    return response.data;
  },

  // Get blocked users
  getBlockedUsers: async () => {
    const response = await api.get('/friends/blocked');
    return response.data;
  },
};
