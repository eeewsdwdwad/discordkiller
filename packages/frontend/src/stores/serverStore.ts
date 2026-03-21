import { create } from 'zustand';
import api from '../lib/api';
import { cacheService } from '../lib/cacheService';

interface Server {
  id: string;
  name: string;
  icon?: string;
  ownerId: string;
  vanityUrl?: string;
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

interface Invite {
  id: string;
  code: string;
  serverId: string;
  creatorId: string;
  expiresAt?: Date;
  maxUses?: number;
  uses: number;
  createdAt: Date;
}

interface ServerState {
  servers: Server[];
  currentServer: Server | null;
  isLoading: boolean;
  fetchServers: () => Promise<void>;
  createServer: (data: { name: string; icon?: string }) => Promise<Server>;
  updateServer: (id: string, data: { name?: string; icon?: string | null; vanityUrl?: string | null }) => Promise<void>;
  deleteServer: (id: string) => Promise<void>;
  setCurrentServer: (server: Server | null) => void;
  getServerById: (id: string) => Promise<Server>;
  checkVanityUrl: (vanityUrl: string) => Promise<boolean>;
  getServerByVanityUrl: (vanityUrl: string) => Promise<any>;
  createInvite: (serverId: string, data: { expiresAt?: string; maxUses?: number }) => Promise<Invite>;
  joinServer: (inviteCode: string) => Promise<Server>;
  getServerMembers: (serverId: string) => Promise<any[]>;
  removeMember: (serverId: string, userId: string) => Promise<void>;
  leaveServer: (serverId: string) => Promise<void>;
  updateMemberRole: (serverId: string, userId: string, role: 'ADMIN' | 'MEMBER') => Promise<void>;
}

export const useServerStore = create<ServerState>((set, _get) => ({
  servers: [],
  currentServer: null,
  isLoading: false,

  fetchServers: async () => {
    set({ isLoading: true });
    try {
      const response = await api.get('/servers');
      const servers = response.data;

      // Cache servers
      await cacheService.cacheServers(servers);

      set({ servers, isLoading: false });
    } catch (error) {
      // Try to load from cache if offline
      console.log('[Servers] Failed to fetch from server, loading from cache');
      try {
        const cachedServers = await cacheService.getCachedServers();
        set({ servers: cachedServers, isLoading: false });
      } catch (cacheError) {
        set({ isLoading: false });
        throw error;
      }
    }
  },

  createServer: async (data) => {
    const response = await api.post('/servers', data);
    const newServer = response.data;

    // Cache the new server
    await cacheService.cacheServer(newServer);

    set((state) => ({
      servers: [...state.servers, newServer],
      currentServer: newServer,
    }));
    return newServer;
  },

  updateServer: async (id, data) => {
    const response = await api.patch(`/servers/${id}`, data);
    const updatedServer = response.data;

    // Update cache
    await cacheService.cacheServer(updatedServer);

    set((state) => ({
      servers: state.servers.map((s) => (s.id === id ? updatedServer : s)),
      currentServer: state.currentServer?.id === id ? updatedServer : state.currentServer,
    }));
  },

  deleteServer: async (id) => {
    await api.delete(`/servers/${id}`);

    // Remove from cache
    await cacheService.deleteCachedServer(id);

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

  checkVanityUrl: async (vanityUrl) => {
    const response = await api.post('/servers/vanity/check', { vanityUrl });
    return response.data.available;
  },

  getServerByVanityUrl: async (vanityUrl) => {
    const response = await api.get(`/servers/vanity/${vanityUrl}`);
    return response.data;
  },

  createInvite: async (serverId, data) => {
    const response = await api.post(`/servers/${serverId}/invites`, data);
    return response.data;
  },

  joinServer: async (inviteCode) => {
    const response = await api.post('/servers/join', { inviteCode });
    const server = response.data;
    set((state) => ({
      servers: [...state.servers, server],
    }));
    return server;
  },

  getServerMembers: async (serverId) => {
    const response = await api.get(`/servers/${serverId}/members`);
    return response.data;
  },

  removeMember: async (serverId, userId) => {
    await api.delete(`/servers/${serverId}/members/${userId}`);
  },

  leaveServer: async (serverId) => {
    await api.post(`/servers/${serverId}/leave`);
    set((state) => ({
      servers: state.servers.filter((s) => s.id !== serverId),
      currentServer: state.currentServer?.id === serverId ? null : state.currentServer,
    }));
  },

  updateMemberRole: async (serverId, userId, role) => {
    await api.patch(`/servers/${serverId}/members/${userId}`, { role });
  },
}));