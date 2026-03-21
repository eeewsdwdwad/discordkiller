import { create } from 'zustand';

interface OfflineState {
  isOnline: boolean;
  lastSyncTime: Date | null;
  queuedMessagesCount: number;
  setOnline: (online: boolean) => void;
  setLastSyncTime: (time: Date) => void;
  setQueuedMessagesCount: (count: number) => void;
  incrementQueuedMessages: () => void;
  decrementQueuedMessages: () => void;
}

export const useOfflineStore = create<OfflineState>((set) => ({
  isOnline: navigator.onLine,
  lastSyncTime: null,
  queuedMessagesCount: 0,

  setOnline: (online) => set({ isOnline: online }),

  setLastSyncTime: (time) => set({ lastSyncTime: time }),

  setQueuedMessagesCount: (count) => set({ queuedMessagesCount: count }),

  incrementQueuedMessages: () =>
    set((state) => ({ queuedMessagesCount: state.queuedMessagesCount + 1 })),

  decrementQueuedMessages: () =>
    set((state) => ({
      queuedMessagesCount: Math.max(0, state.queuedMessagesCount - 1)
    })),
}));
