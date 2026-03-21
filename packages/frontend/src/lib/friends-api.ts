import api from './api';

export interface User {
  id: string;
  username: string;
  avatar?: string;
  status?: string;
  customStatus?: string;
  bio?: string;
}

export interface FriendRequest {
  id: string;
  user: User;
  createdAt: string;
}

export interface Friend {
  friendshipId: string;
  friend: User;
  since: string;
}

export interface BlockedUser {
  id: string;
  blocked: User;
  createdAt: string;
}

export interface FriendSuggestion {
  user: User;
  mutualServers: number;
}

// Send friend request
export const sendFriendRequest = async (friendId: string) => {
  const response = await api.post('/friends/requests', { friendId });
  return response.data;
};

// Get pending friend requests
export const getPendingRequests = async (): Promise<FriendRequest[]> => {
  const response = await api.get('/friends/requests');
  return response.data;
};

// Accept friend request
export const acceptFriendRequest = async (requestId: string) => {
  const response = await api.post(`/friends/requests/${requestId}/accept`);
  return response.data;
};

// Decline friend request
export const declineFriendRequest = async (requestId: string) => {
  const response = await api.post(`/friends/requests/${requestId}/decline`);
  return response.data;
};

// Get friends list
export const getFriends = async (): Promise<Friend[]> => {
  const response = await api.get('/friends');
  return response.data;
};

// Get online friends
export const getOnlineFriends = async (): Promise<Friend[]> => {
  const response = await api.get('/friends/online');
  return response.data;
};

// Remove friend
export const removeFriend = async (friendshipId: string) => {
  const response = await api.delete(`/friends/${friendshipId}`);
  return response.data;
};

// Get friend suggestions
export const getFriendSuggestions = async (): Promise<FriendSuggestion[]> => {
  const response = await api.get('/friends/suggestions');
  return response.data;
};

// Block user
export const blockUser = async (userId: string) => {
  const response = await api.post(`/friends/block/${userId}`);
  return response.data;
};

// Unblock user
export const unblockUser = async (userId: string) => {
  const response = await api.delete(`/friends/block/${userId}`);
  return response.data;
};

// Get blocked users
export const getBlockedUsers = async (): Promise<BlockedUser[]> => {
  const response = await api.get('/friends/blocked');
  return response.data;
};
