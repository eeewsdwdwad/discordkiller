import { useState, useEffect } from 'react';
import api from '../../lib/api';
import { Button } from '../index';

interface NotificationSettings {
  desktopNotifications: boolean;
  emailNotifications: boolean;
  mentionNotifications: boolean;
  dmNotifications: boolean;
  soundEnabled: boolean;
  notificationSound: string;
}

export function NotificationsSection() {
  const [settings, setSettings] = useState<NotificationSettings>({
    desktopNotifications: true,
    emailNotifications: true,
    mentionNotifications: true,
    dmNotifications: true,
    soundEnabled: true,
    notificationSound: 'default',
  });
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchSettings();
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await api.get('/users/me/notifications');
      setSettings(response.data);
    } catch (error) {
      console.error('Failed to fetch notification settings:', error);
    }
  };

  const handleSave = async () => {
    setMessage(null);
    setIsLoading(true);

    try {
      await api.patch('/users/me/notifications', settings);
      setMessage({ type: 'success', text: 'Notification settings saved!' });
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to save settings'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        setMessage({ type: 'success', text: 'Desktop notifications enabled!' });
      }
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Notifications</h2>
        <p className="text-text-secondary">Manage how you receive notifications</p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-md ${
            message.type === 'success'
              ? 'bg-green-500/10 border border-green-500 text-green-500'
              : 'bg-error-500/10 border border-error-500 text-error-500'
          }`}
          role="alert"
        >
          {message.text}
        </div>
      )}

      {/* Desktop Notifications */}
      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Desktop Notifications</h3>

        {permission === 'denied' && (
          <div className="mb-4 p-3 bg-error-500/10 border border-error-500 rounded-lg">
            <p className="text-error-500 text-sm">
              Desktop notifications are blocked. Please enable them in your browser settings.
            </p>
          </div>
        )}

        {permission === 'default' && (
          <div className="mb-4">
            <p className="text-text-secondary mb-3">
              Enable desktop notifications to stay updated even when NEXUS is in the background.
            </p>
            <Button onClick={requestNotificationPermission} variant="secondary">
              Enable Desktop Notifications
            </Button>
          </div>
        )}

        {permission === 'granted' && (
          <label className="flex items-center justify-between p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
            <div className="flex-1">
              <p className="text-text-primary font-medium">Desktop Notifications</p>
              <p className="text-sm text-text-secondary">Show notifications on your desktop</p>
            </div>
            <input
              type="checkbox"
              checked={settings.desktopNotifications}
              onChange={(e) => setSettings({ ...settings, desktopNotifications: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded"
            />
          </label>
        )}
      </div>

      {/* Notification Types */}
      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Notification Types</h3>
        <div className="space-y-4">
          <label className="flex items-center justify-between p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
            <div className="flex-1">
              <p className="text-text-primary font-medium">Mentions</p>
              <p className="text-sm text-text-secondary">When someone mentions you</p>
            </div>
            <input
              type="checkbox"
              checked={settings.mentionNotifications}
              onChange={(e) => setSettings({ ...settings, mentionNotifications: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
            <div className="flex-1">
              <p className="text-text-primary font-medium">Direct Messages</p>
              <p className="text-sm text-text-secondary">When you receive a DM</p>
            </div>
            <input
              type="checkbox"
              checked={settings.dmNotifications}
              onChange={(e) => setSettings({ ...settings, dmNotifications: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
            <div className="flex-1">
              <p className="text-text-primary font-medium">Email Notifications</p>
              <p className="text-sm text-text-secondary">Receive notifications via email</p>
            </div>
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded"
            />
          </label>
        </div>
      </div>

      {/* Sound Settings */}
      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Sound Settings</h3>
        <div className="space-y-4">
          <label className="flex items-center justify-between p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
            <div className="flex-1">
              <p className="text-text-primary font-medium">Notification Sounds</p>
              <p className="text-sm text-text-secondary">Play a sound for notifications</p>
            </div>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => setSettings({ ...settings, soundEnabled: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded"
            />
          </label>

          {settings.soundEnabled && (
            <div>
              <label className="block text-xs font-bold uppercase text-text-secondary mb-2">
                Notification Sound
              </label>
              <select
                value={settings.notificationSound}
                onChange={(e) => setSettings({ ...settings, notificationSound: e.target.value })}
                className="w-full bg-background-tertiary text-text-primary border border-border-secondary rounded-md px-3 py-2 text-base transition-default focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20"
              >
                <option value="default">Default</option>
                <option value="chime">Chime</option>
                <option value="ding">Ding</option>
                <option value="pop">Pop</option>
              </select>
            </div>
          )}
        </div>
      </div>

      <Button onClick={handleSave} disabled={isLoading}>
        {isLoading ? 'Saving...' : 'Save Changes'}
      </Button>
    </div>
  );
}
