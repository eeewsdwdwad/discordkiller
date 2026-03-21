import api from './api';

export interface Subscription {
  id: string;
  userId: string;
  tier: 'FREE' | 'PRO' | 'PRO_PLUS';
  status: 'ACTIVE' | 'CANCELED' | 'PAST_DUE' | 'UNPAID';
  currentPeriodEnd?: string;
  cancelAtPeriodEnd: boolean;
  features: {
    fileUploadSize: number;
    videoQuality: string;
    customEmojiSlots: number;
    animatedAvatar: boolean;
    profileThemes: boolean;
    hdStreaming: boolean;
    serverBoosts: number;
  };
}

export interface ServerBoost {
  id: string;
  serverId: string;
  userId: string;
  expiresAt: string;
  createdAt: string;
  user: {
    id: string;
    username: string;
    avatar?: string;
  };
}

export const subscriptionsApi = {
  async createCheckoutSession(tier: 'PRO' | 'PRO_PLUS') {
    const response = await api.post('/subscriptions/checkout', { tier });
    return response.data as { sessionId: string; url: string };
  },

  async getPortalUrl() {
    const response = await api.get('/subscriptions/portal');
    return response.data as { url: string };
  },

  async getCurrentSubscription() {
    const response = await api.get('/subscriptions/current');
    return response.data as Subscription;
  },

  async cancelSubscription() {
    const response = await api.post('/subscriptions/cancel');
    return response.data as { message: string };
  },

  async boostServer(serverId: string) {
    const response = await api.post(`/subscriptions/servers/${serverId}/boost`);
    return response.data as ServerBoost;
  },

  async removeBoost(serverId: string) {
    const response = await api.delete(`/subscriptions/servers/${serverId}/boost`);
    return response.data as { message: string };
  },

  async getServerBoosts(serverId: string) {
    const response = await api.get(`/subscriptions/servers/${serverId}/boosts`);
    return response.data as {
      boosts: ServerBoost[];
      level: number;
      count: number;
    };
  },
};
