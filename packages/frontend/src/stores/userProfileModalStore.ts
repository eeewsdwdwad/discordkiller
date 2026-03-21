import { create } from 'zustand';

interface UserProfileModalState {
  isOpen: boolean;
  userId: string | null;
  serverId?: string | null; // Optional server context for roles
  openProfile: (userId: string, serverId?: string) => void;
  closeProfile: () => void;
}

export const useUserProfileModalStore = create<UserProfileModalState>((set) => ({
  isOpen: false,
  userId: null,
  serverId: null,
  openProfile: (userId: string, serverId?: string) => {
    set({ isOpen: true, userId, serverId });
  },
  closeProfile: () => {
    set({ isOpen: false, userId: null, serverId: null });
  },
}));
