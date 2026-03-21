import { create } from 'zustand';
import api from '../lib/api';

interface VoiceSession {
  id: string;
  channelId: string;
  userId: string;
  joinedAt: string;
  user: {
    id: string;
    username: string;
    avatar?: string;
    status: string;
  };
}

interface VoiceState {
  currentVoiceChannel: string | null;
  voiceSessions: VoiceSession[];
  isConnecting: boolean;
  error: string | null;
  isMuted: boolean;
  isDeafened: boolean;

  setCurrentVoiceChannel: (channelId: string | null) => void;
  fetchVoiceSessions: (channelId: string) => Promise<void>;
  joinVoiceChannel: (channelId: string) => Promise<void>;
  leaveVoiceChannel: (channelId: string) => Promise<void>;
  toggleMute: () => void;
  toggleDeafen: () => void;
  clearError: () => void;
}

export const useVoiceStore = create<VoiceState>((set, get) => ({
  currentVoiceChannel: null,
  voiceSessions: [],
  isConnecting: false,
  error: null,
  isMuted: false,
  isDeafened: false,

  setCurrentVoiceChannel: (channelId) => {
    set({ currentVoiceChannel: channelId });
  },

  fetchVoiceSessions: async (channelId: string) => {
    try {
      const response = await api.get(`/voice/channels/${channelId}/sessions`);
      set({ voiceSessions: response.data });
    } catch (error: any) {
      console.error('Failed to fetch voice sessions:', error);
      set({ error: error.response?.data?.error || 'Failed to fetch voice sessions' });
    }
  },

  joinVoiceChannel: async (channelId: string) => {
    set({ isConnecting: true, error: null });
    try {
      await api.post(`/voice/channels/${channelId}/join`);
      set({
        currentVoiceChannel: channelId,
        isConnecting: false,
      });

      // Fetch updated sessions
      await get().fetchVoiceSessions(channelId);
    } catch (error: any) {
      console.error('Failed to join voice channel:', error);
      set({
        error: error.response?.data?.error || 'Failed to join voice channel',
        isConnecting: false,
      });
      throw error;
    }
  },

  leaveVoiceChannel: async (channelId: string) => {
    try {
      await api.post(`/voice/channels/${channelId}/leave`);
      set({
        currentVoiceChannel: null,
        voiceSessions: [],
        isMuted: false,
        isDeafened: false,
      });
    } catch (error: any) {
      console.error('Failed to leave voice channel:', error);
      set({ error: error.response?.data?.error || 'Failed to leave voice channel' });
    }
  },

  toggleMute: () => {
    set((state) => ({
      isMuted: !state.isMuted,
      isDeafened: state.isMuted ? state.isDeafened : false,
    }));
  },

  toggleDeafen: () => {
    set((state) => ({
      isDeafened: !state.isDeafened,
      isMuted: !state.isDeafened ? true : state.isMuted,
    }));
  },

  clearError: () => {
    set({ error: null });
  },
}));
