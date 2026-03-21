import { api } from './client';

export interface SearchResult {
  id: string;
  content: string;
  channelId: string;
  serverId: string;
  userId: string;
  username: string;
  avatar: string | null;
  createdAt: number;
  editedAt: number | null;
  hasLink: boolean;
  hasFile: boolean;
}

export interface SearchResponse {
  hits: SearchResult[];
  total: number;
  offset: number;
  limit: number;
  processingTimeMs: number;
}

export const searchApi = {
  searchMessages: async (
    query: string,
    serverId?: string,
    channelId?: string,
    limit = 50,
    offset = 0
  ): Promise<SearchResponse> => {
    const params = new URLSearchParams({
      q: query,
      limit: limit.toString(),
      offset: offset.toString(),
    });

    if (serverId) params.append('serverId', serverId);
    if (channelId) params.append('channelId', channelId);

    const response = await api.get(`/search/messages?${params.toString()}`);
    return response.data;
  },

  getSearchHistory: async (): Promise<{ history: string[] }> => {
    const response = await api.get('/search/history');
    return response.data;
  },

  reindexMessages: async (serverId?: string): Promise<{ message: string }> => {
    const response = await api.post('/search/reindex', { serverId });
    return response.data;
  },
};
