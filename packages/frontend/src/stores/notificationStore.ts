import { create } from 'zustand';
import { api } from '../lib/api';

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: any;
  read: boolean;
  createdAt: string;
}

export interface NotificationSettings {
  id: string;
  userId: string;
  serverId?: string;
  channelId?: string;
  level: 'ALL' | 'MENTIONS' | 'NONE';
  keywords: string[];
  muteUntil?: string;
  soundEnabled: boolean;
  desktopEnabled: boolean;
}

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  settings: NotificationSettings[];
  isLoading: boolean;

  // Actions
  fetchNotifications: () => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  addNotification: (notification: Notification) => void;
  fetchSettings: (serverId?: string, channelId?: string) => Promise<void>;
  updateSettings: (settings: Partial<NotificationSettings> & { serverId?: string; channelId?: string }) => Promise<void>;
  requestPermission: () => Promise<boolean>;
  playNotificationSound: () => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  settings: [],
  isLoading: false,

  fetchNotifications: async () => {
    try {
      set({ isLoading: true });
      const response = await api.get('/notifications');
      set({
        notifications: response.data.notifications,
        unreadCount: response.data.unreadCount,
        isLoading: false,
      });
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      set({ isLoading: false });
    }
  },

  fetchUnreadCount: async () => {
    try {
      const response = await api.get('/notifications/unread-count');
      set({ unreadCount: response.data.count });
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  },

  markAsRead: async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      }));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  },

  markAllAsRead: async () => {
    try {
      await api.patch('/notifications/read-all');
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
        unreadCount: 0,
      }));
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  },

  addNotification: (notification: Notification) => {
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    }));

    // Play sound if enabled
    const { settings } = get();
    const effectiveSettings = settings.find(
      (s) =>
        (s.channelId === notification.data?.channelId) ||
        (s.serverId === notification.data?.serverId && !s.channelId) ||
        (!s.serverId && !s.channelId)
    );

    if (!effectiveSettings || effectiveSettings.soundEnabled) {
      get().playNotificationSound();
    }

    // Show desktop notification if enabled
    if (
      (!effectiveSettings || effectiveSettings.desktopEnabled) &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      new Notification(notification.title, {
        body: notification.body,
        icon: '/icon.png',
        tag: notification.id,
      });
    }
  },

  fetchSettings: async (serverId?: string, channelId?: string) => {
    try {
      const params = new URLSearchParams();
      if (serverId) params.append('serverId', serverId);
      if (channelId) params.append('channelId', channelId);

      const response = await api.get(`/notifications/settings?${params}`);
      set({ settings: response.data });
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    }
  },

  updateSettings: async (settings) => {
    try {
      const response = await api.put('/notifications/settings', settings);
      set((state) => {
        const existingIndex = state.settings.findIndex(
          (s) =>
            s.serverId === settings.serverId &&
            s.channelId === settings.channelId
        );

        if (existingIndex >= 0) {
          const newSettings = [...state.settings];
          newSettings[existingIndex] = response.data;
          return { settings: newSettings };
        } else {
          return { settings: [...state.settings, response.data] };
        }
      });
    } catch (error) {
      console.error('Failed to update settings:', error);
      throw error;
    }
  },

  requestPermission: async () => {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  },

  playNotificationSound: () => {
    try {
      // Use Web Audio API to generate a simple notification beep
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.error('Failed to play notification sound:', error);
    }
  },
}));
