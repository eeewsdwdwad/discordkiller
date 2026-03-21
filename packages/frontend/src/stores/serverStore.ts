import { create } from 'zustand';
import api from '../lib/api';

interface Server {
  id: string;
  name: string;
  icon?: string;
  ownerId: string;
  channels: any[];
  members: any[];
  owner: {
    id: string;
    username: string;
    avatar?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface ServerState {
  servers: Server[];
  currentServer: Server | null;
  isLoading: boolean;
  fetchServers: () => Promise<void>;
  createServer: (data: { name: string; icon?: string }) => Promise<Server>;
  updateServer: (id: string, data: { name?: string; icon?: string | null }) => Promise<void>;
  deleteServer: (id: string) => Promise<void>;
  setCurrentServer: (server: Server | null) => void;
  getServerById: (id: string) => Promise<Server>;
}

export const useServerStore = create<ServerState>((set, get) => ({
  servers: [],
  currentServer: null,
  isLoading: false,

  fetchServers: async () => {
    set({ isLoading: true });
    try {
      const response = await api.get('/servers');
      set({ servers: response.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  createServer: async (data) => {
    const response = await api.post('/servers', data);
    const newServer = response.data;
    set((state) => ({
      servers: [...state.servers, newServer],
      currentServer: newServer,
    }));
    return newServer;
  },

  updateServer: async (id, data) => {
    const response = await api.patch(`/servers/${id}`, data);
    const updatedServer = response.data;
    set((state) => ({
      servers: state.servers.map((s) => (s.id === id ? updatedServer : s)),
      currentServer: state.currentServer?.id === id ? updatedServer : state.currentServer,
    }));
  },

  deleteServer: async (id) => {
    await api.delete(`/servers/${id}`);
    set((state) => ({
      servers: state.servers.filter((s) => s.id !== id),
      currentServer: state.currentServer?.id === id ? null : state.currentServer,
    }));
  },

  setCurrentServer: (server) => set({ currentServer: server }),

  getServerById: async (id) => {
    const response = await api.get(`/servers/${id}`);
    return response.data;
  },
}));