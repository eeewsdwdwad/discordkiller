import { create } from 'zustand';
import axios from 'axios';

interface ServerFolder {
  id: string;
  userId: string;
  name: string;
  color: string;
  position: number;
  collapsed: boolean;
  serverIds: string[];
  createdAt: string;
}

interface FolderStore {
  folders: ServerFolder[];
  isLoading: boolean;
  error: string | null;
  fetchFolders: () => Promise<void>;
  createFolder: (data: { name: string; color?: string; position: number }) => Promise<ServerFolder>;
  updateFolder: (id: string, data: Partial<ServerFolder>) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  addServerToFolder: (folderId: string, serverId: string) => Promise<void>;
  removeServerFromFolder: (folderId: string, serverId: string) => Promise<void>;
  toggleFolderCollapse: (folderId: string) => Promise<void>;
}

export const useFolderStore = create<FolderStore>((set, get) => ({
  folders: [],
  isLoading: false,
  error: null,

  fetchFolders: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.get('/api/folders');
      set({ folders: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to fetch folders', isLoading: false });
    }
  },

  createFolder: async (data) => {
    try {
      const response = await axios.post('/api/folders', data);
      set((state) => ({ folders: [...state.folders, response.data] }));
      return response.data;
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to create folder' });
      throw error;
    }
  },

  updateFolder: async (id, data) => {
    try {
      const response = await axios.patch(`/api/folders/${id}`, data);
      set((state) => ({
        folders: state.folders.map((f) => (f.id === id ? response.data : f)),
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to update folder' });
      throw error;
    }
  },

  deleteFolder: async (id) => {
    try {
      await axios.delete(`/api/folders/${id}`);
      set((state) => ({
        folders: state.folders.filter((f) => f.id !== id),
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to delete folder' });
      throw error;
    }
  },

  addServerToFolder: async (folderId, serverId) => {
    const folder = get().folders.find((f) => f.id === folderId);
    if (!folder) return;

    const updatedServerIds = [...folder.serverIds, serverId];
    await get().updateFolder(folderId, { serverIds: updatedServerIds });
  },

  removeServerFromFolder: async (folderId, serverId) => {
    const folder = get().folders.find((f) => f.id === folderId);
    if (!folder) return;

    const updatedServerIds = folder.serverIds.filter((id) => id !== serverId);
    await get().updateFolder(folderId, { serverIds: updatedServerIds });
  },

  toggleFolderCollapse: async (folderId) => {
    const folder = get().folders.find((f) => f.id === folderId);
    if (!folder) return;

    await get().updateFolder(folderId, { collapsed: !folder.collapsed });
  },
}));
