import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { KeyboardShortcut } from '../types/shortcuts';
import { DEFAULT_SHORTCUTS } from '../config/shortcuts';

interface ShortcutsState {
  shortcuts: KeyboardShortcut[];
  customShortcuts: Record<string, KeyboardShortcut>;
  isEnabled: boolean;

  // Actions
  updateShortcut: (id: string, shortcut: Partial<KeyboardShortcut>) => void;
  resetShortcut: (id: string) => void;
  resetAllShortcuts: () => void;
  toggleShortcuts: (enabled: boolean) => void;
  getShortcut: (id: string) => KeyboardShortcut | undefined;
  getShortcutsByCategory: (category: string) => KeyboardShortcut[];
}

export const useShortcutsStore = create<ShortcutsState>()(
  persist(
    (set, get) => ({
      shortcuts: DEFAULT_SHORTCUTS,
      customShortcuts: {},
      isEnabled: true,

      updateShortcut: (id, updates) => {
        set((state) => {
          const shortcut = state.shortcuts.find((s) => s.id === id);
          if (!shortcut) return state;

          const updated = { ...shortcut, ...updates };
          return {
            customShortcuts: {
              ...state.customShortcuts,
              [id]: updated,
            },
            shortcuts: state.shortcuts.map((s) =>
              s.id === id ? updated : s
            ),
          };
        });
      },

      resetShortcut: (id) => {
        set((state) => {
          const defaultShortcut = DEFAULT_SHORTCUTS.find((s) => s.id === id);
          if (!defaultShortcut) return state;

          const { [id]: _, ...rest } = state.customShortcuts;
          return {
            customShortcuts: rest,
            shortcuts: state.shortcuts.map((s) =>
              s.id === id ? defaultShortcut : s
            ),
          };
        });
      },

      resetAllShortcuts: () => {
        set({
          shortcuts: DEFAULT_SHORTCUTS,
          customShortcuts: {},
        });
      },

      toggleShortcuts: (enabled) => {
        set({ isEnabled: enabled });
      },

      getShortcut: (id) => {
        return get().shortcuts.find((s) => s.id === id);
      },

      getShortcutsByCategory: (category) => {
        return get().shortcuts.filter((s) => s.category === category);
      },
    }),
    {
      name: 'nexus-shortcuts',
      partialize: (state) => ({
        customShortcuts: state.customShortcuts,
        isEnabled: state.isEnabled,
      }),
    }
  )
);
