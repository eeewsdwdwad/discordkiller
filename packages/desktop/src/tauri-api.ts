import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { sendNotification } from '@tauri-apps/plugin-notification';
import { check } from '@tauri-apps/plugin-updater';
import { relaunch } from '@tauri-apps/plugin-process';

export interface AudioState {
  isMuted: boolean;
  isDeafened: boolean;
}

export class TauriAPI {
  private static instance: TauriAPI;
  private audioStateListeners: ((state: AudioState) => void)[] = [];
  private shortcutListeners: ((shortcut: string) => void)[] = [];

  private constructor() {
    this.setupEventListeners();
  }

  static getInstance(): TauriAPI {
    if (!TauriAPI.instance) {
      TauriAPI.instance = new TauriAPI();
    }
    return TauriAPI.instance;
  }

  private async setupEventListeners() {
    // Listen for audio state changes
    await listen<[boolean, boolean]>('audio-state-changed', (event) => {
      const [isMuted, isDeafened] = event.payload;
      this.audioStateListeners.forEach(listener =>
        listener({ isMuted, isDeafened })
      );
    });

    // Listen for global shortcuts
    await listen<string>('global-shortcut', (event) => {
      this.shortcutListeners.forEach(listener =>
        listener(event.payload)
      );
    });
  }

  // Audio controls
  async toggleMute(): Promise<boolean> {
    return await invoke<boolean>('toggle_mute');
  }

  async toggleDeafen(): Promise<boolean> {
    return await invoke<boolean>('toggle_deafen');
  }

  async getAudioState(): Promise<AudioState> {
    const [isMuted, isDeafened] = await invoke<[boolean, boolean]>('get_audio_state');
    return { isMuted, isDeafened };
  }

  onAudioStateChange(callback: (state: AudioState) => void) {
    this.audioStateListeners.push(callback);
    return () => {
      this.audioStateListeners = this.audioStateListeners.filter(l => l !== callback);
    };
  }

  // Global shortcuts
  onGlobalShortcut(callback: (shortcut: string) => void) {
    this.shortcutListeners.push(callback);
    return () => {
      this.shortcutListeners = this.shortcutListeners.filter(l => l !== callback);
    };
  }

  // Window controls
  async minimizeToTray(): Promise<void> {
    await invoke('minimize_to_tray');
  }

  async showMainWindow(): Promise<void> {
    await invoke('show_main_window');
  }

  // Notifications
  async showNotification(title: string, body: string): Promise<void> {
    try {
      await sendNotification({ title, body });
    } catch (error) {
      console.error('Failed to show notification:', error);
    }
  }

  // Auto-updater
  async checkForUpdates(): Promise<void> {
    try {
      const update = await check();
      if (update?.available) {
        const shouldUpdate = confirm(
          `Update available: ${update.version}\n\nWould you like to install it now?`
        );

        if (shouldUpdate) {
          await update.downloadAndInstall();
          await relaunch();
        }
      }
    } catch (error) {
      console.error('Failed to check for updates:', error);
    }
  }
}

// Export singleton instance
export const tauriAPI = TauriAPI.getInstance();

// Helper to check if running in Tauri
export const isTauri = () => {
  return '__TAURI__' in window;
};
