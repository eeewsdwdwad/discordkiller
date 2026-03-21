import React, { useEffect, useState } from 'react';
import { tauriAPI, isTauri, AudioState } from './tauri-api';

export function useTauriAudio() {
  const [audioState, setAudioState] = useState<AudioState>({
    isMuted: false,
    isDeafened: false,
  });

  useEffect(() => {
    if (!isTauri()) return;

    // Get initial state
    tauriAPI.getAudioState().then(setAudioState);

    // Listen for changes
    const unsubscribe = tauriAPI.onAudioStateChange(setAudioState);

    return unsubscribe;
  }, []);

  const toggleMute = async () => {
    if (!isTauri()) return;
    const isMuted = await tauriAPI.toggleMute();
    setAudioState(prev => ({ ...prev, isMuted }));
  };

  const toggleDeafen = async () => {
    if (!isTauri()) return;
    const isDeafened = await tauriAPI.toggleDeafen();
    setAudioState(prev => ({ ...prev, isDeafened }));
  };

  return {
    ...audioState,
    toggleMute,
    toggleDeafen,
  };
}

export function useTauriShortcuts(
  onShortcut: (shortcut: string) => void
) {
  useEffect(() => {
    if (!isTauri()) return;

    const unsubscribe = tauriAPI.onGlobalShortcut(onShortcut);
    return unsubscribe;
  }, [onShortcut]);
}

export function useTauriNotifications() {
  const showNotification = async (title: string, body: string) => {
    if (!isTauri()) {
      // Fallback to web notifications
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body });
      }
      return;
    }

    await tauriAPI.showNotification(title, body);
  };

  return { showNotification };
}

export function useTauriUpdater() {
  const [checking, setChecking] = useState(false);

  const checkForUpdates = async () => {
    if (!isTauri()) return;

    setChecking(true);
    try {
      await tauriAPI.checkForUpdates();
    } finally {
      setChecking(false);
    }
  };

  return { checkForUpdates, checking };
}
