import React, { useEffect } from 'react';
import { useTauriAudio, useTauriShortcuts, useTauriNotifications, isTauri } from '@nexus/desktop';

/**
 * Example component showing Tauri desktop integration
 * Add this to your main App component or voice channel component
 */
export function DesktopIntegration() {
  const { isMuted, isDeafened, toggleMute, toggleDeafen } = useTauriAudio();
  const { showNotification } = useTauriNotifications();

  // Handle global shortcuts
  useTauriShortcuts((shortcut) => {
    switch (shortcut) {
      case 'push-to-talk':
        console.log('Push-to-talk activated');
        // Implement PTT logic here
        break;
      default:
        console.log('Unknown shortcut:', shortcut);
    }
  });

  // Show notification when audio state changes
  useEffect(() => {
    if (!isTauri()) return;

    if (isMuted) {
      showNotification('NEXUS', 'Microphone muted');
    }
    if (isDeafened) {
      showNotification('NEXUS', 'Audio deafened');
    }
  }, [isMuted, isDeafened]);

  // Don't render anything if not in Tauri
  if (!isTauri()) {
    return null;
  }

  return (
    <div className="desktop-integration">
      {/* This component handles desktop-specific features */}
      {/* You can add UI elements here if needed */}
    </div>
  );
}

/**
 * Add this to your voice controls component
 */
export function VoiceControlsWithDesktop() {
  const { isMuted, isDeafened, toggleMute, toggleDeafen } = useTauriAudio();

  return (
    <div className="voice-controls">
      <button
        onClick={toggleMute}
        className={isMuted ? 'muted' : ''}
        title="Toggle Mute (Ctrl+Shift+M)"
      >
        {isMuted ? '🔇' : '🎤'}
      </button>
      <button
        onClick={toggleDeafen}
        className={isDeafened ? 'deafened' : ''}
        title="Toggle Deafen (Ctrl+Shift+D)"
      >
        {isDeafened ? '🔇' : '🔊'}
      </button>
    </div>
  );
}

/**
 * Add this to your settings page
 */
export function DesktopSettings() {
  const { checkForUpdates, checking } = useTauriUpdater();

  if (!isTauri()) {
    return null;
  }

  return (
    <div className="desktop-settings">
      <h3>Desktop Settings</h3>

      <div className="setting-item">
        <label>Global Shortcuts</label>
        <ul>
          <li>Push-to-Talk: Ctrl+Shift+T</li>
          <li>Toggle Mute: Ctrl+Shift+M</li>
          <li>Toggle Deafen: Ctrl+Shift+D</li>
        </ul>
      </div>

      <div className="setting-item">
        <button onClick={checkForUpdates} disabled={checking}>
          {checking ? 'Checking...' : 'Check for Updates'}
        </button>
      </div>
    </div>
  );
}
