import { create } from 'zustand';
import api from '../lib/api';

interface Channel {
  id: string;
  serverId: string;
  name: string;
  type: 'TEXT' | 'VOICE';
  position: number;
  categoryId?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ChannelState {
  channels: Channel[];
  currentChannel: Channel | null;
  isLoading: boolean;
  fetchChannels: (serverId: string) => Promise<void>;
  createChannel: (serverId: string, data: { name: string; type: 'TEXT' | 'VOICE'; categoryId?: string }) => Promise<Channel>;
  updateChannel: (id: string, data: { name?: string; position?: number; categoryId?: string | null }) => Promise<void>;
  deleteChannel: (id: string) => Promise<void>;
  setCurrentChannel: (channel: Channel | null) => void;
}

export const useChannelStore = create<ChannelState>((set, _get) => ({
  channels: [],
  currentChannel: null,
  isLoading: false,

  fetchChannels: async (serverId) => {
    set({ isLoading: true });
    try {
      const response = await api.get(`/servers/${serverId}/channels`);
      set({ channels: response.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  createChannel: async (serverId, data) => {
    const response = await api.post(`/servers/${serverId}/channels`, data);
    const newChannel = response.data;
    set((state) => ({
      channels: [...state.channels, newChannel],
    }));
    return newChannel;
  },

  updateChannel: async (id, data) => {
    const response = await api.patch(`/channels/${id}`, data);
    const updatedChannel = response.data;
    set((state) => ({
      channels: state.channels.map((c) => (c.id === id ? updatedChannel : c)),
      currentChannel: state.currentChannel?.id === id ? updatedChannel : state.currentChannel,
    }));
  },

  deleteChannel: async (id) => {
    await api.delete(`/channels/${id}`);
    set((state) => ({
      channels: state.channels.filter((c) => c.id !== id),
      currentChannel: state.currentChannel?.id === id ? null : state.currentChannel,
    }));
  },

  setCurrentChannel: (channel) => set({ currentChannel: channel }),
}));
