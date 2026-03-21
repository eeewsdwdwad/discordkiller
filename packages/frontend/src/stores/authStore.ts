import { create } from 'zustand';
import { User } from '@nexus/shared';
import api from '../lib/api';
import { useUserStore } from './userStore';
import { socketService } from '../lib/socket';
import { encryptionService } from '../lib/encryption';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  login: (email: string, password: string) => Promise<any>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,

  setUser: (user) => {
    set({ user });
    useUserStore.getState().setCurrentUser(user);

    // Connect to Socket.IO when user is set
    if (user) {
      const token = localStorage.getItem('accessToken');
      if (token) {
        socketService.connect(token, user.id);
      }

      // Initialize encryption for the user
      encryptionService.initialize(user.id).catch((error) => {
        console.error('Failed to initialize encryption:', error);
      });
    }
  },

  setAuth: (user, accessToken, refreshToken) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    set({ user });
    useUserStore.getState().setCurrentUser(user);

    // Connect to Socket.IO
    socketService.connect(accessToken, user.id);

    // Initialize encryption
    encryptionService.initialize(user.id).catch((error) => {
      console.error('Failed to initialize encryption:', error);
    });
  },

  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });

    // Check if 2FA is required
    if (response.data.requires2FA) {
      return response.data;
    }

    const { user, accessToken, refreshToken } = response.data;

    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    set({ user });
    useUserStore.getState().setCurrentUser(user);

    // Connect to Socket.IO after login
    socketService.connect(accessToken, user.id);

    // Initialize encryption
    await encryptionService.initialize(user.id);

    return response.data;
  },

  register: async (email, username, password) => {
    const response = await api.post('/auth/register', { email, username, password });
    const { user, accessToken, refreshToken } = response.data;

    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    set({ user });
    useUserStore.getState().setCurrentUser(user);

    // Connect to Socket.IO after registration
    socketService.connect(accessToken, user.id);

    // Initialize encryption
    await encryptionService.initialize(user.id);
  },

  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({ user: null });
    useUserStore.getState().setCurrentUser(null);

    // Disconnect from Socket.IO on logout
    socketService.disconnect();
  },

  checkAuth: async () => {
    try {
      console.log('[Auth] Checking authentication...');
      const token = localStorage.getItem('accessToken');
      if (!token) {
        console.log('[Auth] No token found, setting isLoading to false');
        set({ isLoading: false });
        return;
      }

      console.log('[Auth] Token found, calling /auth/me');
      const response = await api.get('/auth/me');
      console.log('[Auth] User authenticated:', response.data);
      set({ user: response.data, isLoading: false });
      useUserStore.getState().setCurrentUser(response.data);

      // Connect to Socket.IO if authenticated
      socketService.connect(token, response.data.id);

      // Initialize encryption
      await encryptionService.initialize(response.data.id);
    } catch (error) {
      console.error('[Auth] Authentication check failed:', error);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      set({ user: null, isLoading: false });
      useUserStore.getState().setCurrentUser(null);
    }
  },
}));
