import { describe, it, expect, vi, beforeEach } from 'vitest';
import { tauriAPI, isTauri } from '../src/tauri-api';

// Mock Tauri APIs
vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn(),
}));

vi.mock('@tauri-apps/api/event', () => ({
  listen: vi.fn(),
}));

vi.mock('@tauri-apps/plugin-notification', () => ({
  sendNotification: vi.fn(),
}));

describe('Tauri API', () => {
  describe('isTauri', () => {
    it('should return false when not in Tauri environment', () => {
      expect(isTauri()).toBe(false);
    });

    it('should return true when in Tauri environment', () => {
      (global as any).__TAURI__ = true;
      expect(isTauri()).toBe(true);
      delete (global as any).__TAURI__;
    });
  });

  describe('Audio State', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('should toggle mute', async () => {
      const { invoke } = await import('@tauri-apps/api/core');
      (invoke as any).mockResolvedValue(true);

      const result = await tauriAPI.toggleMute();
      expect(result).toBe(true);
      expect(invoke).toHaveBeenCalledWith('toggle_mute');
    });

    it('should toggle deafen', async () => {
      const { invoke } = await import('@tauri-apps/api/core');
      (invoke as any).mockResolvedValue(true);

      const result = await tauriAPI.toggleDeafen();
      expect(result).toBe(true);
      expect(invoke).toHaveBeenCalledWith('toggle_deafen');
    });

    it('should get audio state', async () => {
      const { invoke } = await import('@tauri-apps/api/core');
      (invoke as any).mockResolvedValue([false, false]);

      const result = await tauriAPI.getAudioState();
      expect(result).toEqual({ isMuted: false, isDeafened: false });
      expect(invoke).toHaveBeenCalledWith('get_audio_state');
    });
  });

  describe('Window Management', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('should minimize to tray', async () => {
      const { invoke } = await import('@tauri-apps/api/core');
      (invoke as any).mockResolvedValue(undefined);

      await tauriAPI.minimizeToTray();
      expect(invoke).toHaveBeenCalledWith('minimize_to_tray');
    });

    it('should show main window', async () => {
      const { invoke } = await import('@tauri-apps/api/core');
      (invoke as any).mockResolvedValue(undefined);

      await tauriAPI.showMainWindow();
      expect(invoke).toHaveBeenCalledWith('show_main_window');
    });
  });

  describe('Notifications', () => {
    it('should show notification', async () => {
      const { sendNotification } = await import('@tauri-apps/plugin-notification');
      (sendNotification as any).mockResolvedValue(undefined);

      await tauriAPI.showNotification('Test', 'Message');
      expect(sendNotification).toHaveBeenCalledWith({
        title: 'Test',
        body: 'Message',
      });
    });

    it('should handle notification errors', async () => {
      const { sendNotification } = await import('@tauri-apps/plugin-notification');
      (sendNotification as any).mockRejectedValue(new Error('Failed'));

      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      await tauriAPI.showNotification('Test', 'Message');
      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });
  });

  describe('Event Listeners', () => {
    it('should register audio state change listener', () => {
      const callback = vi.fn();
      const unsubscribe = tauriAPI.onAudioStateChange(callback);

      expect(typeof unsubscribe).toBe('function');
    });

    it('should unregister audio state change listener', () => {
      const callback = vi.fn();
      const unsubscribe = tauriAPI.onAudioStateChange(callback);

      unsubscribe();
      // Listener should be removed
    });

    it('should register global shortcut listener', () => {
      const callback = vi.fn();
      const unsubscribe = tauriAPI.onGlobalShortcut(callback);

      expect(typeof unsubscribe).toBe('function');
    });
  });
});
