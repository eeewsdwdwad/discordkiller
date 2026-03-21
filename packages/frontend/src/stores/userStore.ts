import { create } from 'zustand';
import { User, UserStatus } from '@nexus/shared';
import api from '../lib/api';

interface UserState {
  currentUser: User | null;
  isLoading: boolean;
  updateProfile: (data: {
    username?: string;
    bio?: string | null;
    avatar?: string | null;
    status?: UserStatus;
    customStatus?: string | null;
  }) => Promise<void>;
  getUserById: (id: string) => Promise<User>;
  setCurrentUser: (user: User | null) => void;
}

export const useUserStore = create<UserState>((set, _get) => ({
  currentUser: null,
  isLoading: false,

  setCurrentUser: (user) => set({ currentUser: user }),

  updateProfile: async (data) => {
    set({ isLoading: true });
    try {
      const response = await api.patch('/users/me', data);
      set({ currentUser: response.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  getUserById: async (id: string) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },
}));
