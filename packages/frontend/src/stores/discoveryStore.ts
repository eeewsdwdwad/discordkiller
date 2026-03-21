import { create } from 'zustand';
import api from '../lib/api';

interface ServerDiscovery {
  id: string;
  serverId: string;
  description: string;
  category: string;
  tags: string[];
  memberCount: number;
  verified: boolean;
  featured: boolean;
  banner?: string;
  createdAt: string;
  updatedAt: string;
  server: {
    id: string;
    name: string;
    icon?: string;
    createdAt: string;
  };
  onlineCount?: number;
}

interface Category {
  name: string;
  count: number;
}

interface DiscoveryState {
  servers: ServerDiscovery[];
  trendingServers: ServerDiscovery[];
  categories: Category[];
  currentServer: ServerDiscovery | null;
  isLoading: boolean;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  filters: {
    category?: string;
    tags?: string[];
    search?: string;
    verified?: boolean;
    minMembers?: number;
    maxMembers?: number;
  };
  fetchServers: () => Promise<void>;
  fetchTrending: () => Promise<void>;
  fetchCategories: () => Promise<void>;
  fetchServerPreview: (serverId: string) => Promise<void>;
  submitServer: (data: any) => Promise<void>;
  updateListing: (serverId: string, data: any) => Promise<void>;
  removeListing: (serverId: string) => Promise<void>;
  setFilters: (filters: any) => void;
  setPage: (page: number) => void;
  reset: () => void;
}

export const useDiscoveryStore = create<DiscoveryState>((set, get) => ({
  servers: [],
  trendingServers: [],
  categories: [],
  currentServer: null,
  isLoading: false,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  },
  filters: {},

  fetchServers: async () => {
    set({ isLoading: true });
    try {
      const { filters, pagination } = get();
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });

      // Add filters to params
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && key !== 'tags') {
          params.append(key, String(value));
        }
      });

      if (filters.tags && filters.tags.length > 0) {
        filters.tags.forEach(tag => params.append('tags', tag));
      }

      const response = await api.get(`/discovery/servers?${params}`);
      set({
        servers: response.data.servers,
        pagination: response.data.pagination,
        isLoading: false,
      });
    } catch (error) {
      console.error('Failed to fetch discovery servers:', error);
      set({ isLoading: false });
    }
  },

  fetchTrending: async () => {
    try {
      const response = await api.get('/discovery/trending?limit=10');
      set({ trendingServers: response.data });
    } catch (error) {
      console.error('Failed to fetch trending servers:', error);
    }
  },

  fetchCategories: async () => {
    try {
      const response = await api.get('/discovery/categories');
      set({ categories: response.data });
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  },

  fetchServerPreview: async (serverId: string) => {
    set({ isLoading: true });
    try {
      const response = await api.get(`/discovery/servers/${serverId}`);
      set({ currentServer: response.data, isLoading: false });
    } catch (error) {
      console.error('Failed to fetch server preview:', error);
      set({ isLoading: false });
    }
  },

  submitServer: async (data: any) => {
    const response = await api.post('/discovery/servers', data);
    return response.data;
  },

  updateListing: async (serverId: string, data: any) => {
    const response = await api.patch(`/discovery/servers/${serverId}`, data);
    return response.data;
  },

  removeListing: async (serverId: string) => {
    await api.delete(`/discovery/servers/${serverId}`);
  },

  setFilters: (filters: any) => {
    set({ filters: { ...get().filters, ...filters }, pagination: { ...get().pagination, page: 1 } });
    get().fetchServers();
  },

  setPage: (page: number) => {
    set({ pagination: { ...get().pagination, page } });
    get().fetchServers();
  },

  reset: () => {
    set({
      servers: [],
      trendingServers: [],
      currentServer: null,
      filters: {},
      pagination: { page: 1, limit: 20, total: 0, pages: 0 },
    });
  },
}));
