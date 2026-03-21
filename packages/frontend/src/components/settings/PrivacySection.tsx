import { useState, useEffect } from 'react';
import api from '../../lib/api';
import { Button } from '../index';

interface PrivacySettings {
  allowDMs: 'everyone' | 'friends' | 'none';
  allowFriendRequests: boolean;
  showOnlineStatus: boolean;
  readReceipts: boolean;
}

export function PrivacySection() {
  const [settings, setSettings] = useState<PrivacySettings>({
    allowDMs: 'friends',
    allowFriendRequests: true,
    showOnlineStatus: true,
    readReceipts: true,
  });
  const [blockedUsers, setBlockedUsers] = useState<any[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchSettings();
    fetchBlockedUsers();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await api.get('/users/me/privacy');
      setSettings(response.data);
    } catch (error) {
      console.error('Failed to fetch privacy settings:', error);
    }
  };

  const fetchBlockedUsers = async () => {
    try {
      const response = await api.get('/users/me/blocked');
      setBlockedUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch blocked users:', error);
    }
  };

  const handleSave = async () => {
    setMessage(null);
    setIsLoading(true);

    try {
      await api.patch('/users/me/privacy', settings);
      setMessage({ type: 'success', text: 'Privacy settings saved!' });
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to save settings'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnblock = async (userId: string) => {
    try {
      await api.delete(`/users/me/blocked/${userId}`);
      setBlockedUsers(blockedUsers.filter(u => u.id !== userId));
      setMessage({ type: 'success', text: 'User unblocked' });
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to unblock user'
      });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Privacy & Safety</h2>
        <p className="text-text-secondary">Control who can interact with you</p>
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

      {/* Direct Messages */}
      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Direct Messages</h3>
        <div className="space-y-3">
          <label className="flex items-center gap-3 p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
            <input
              type="radio"
              name="allowDMs"
              value="everyone"
              checked={settings.allowDMs === 'everyone'}
              onChange={(e) => setSettings({ ...settings, allowDMs: e.target.value as any })}
              className="w-4 h-4 text-primary-600"
            />
            <div className="flex-1">
              <p className="text-text-primary font-medium">Everyone</p>
              <p className="text-sm text-text-secondary">Anyone can send you direct messages</p>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
            <input
              type="radio"
              name="allowDMs"
              value="friends"
              checked={settings.allowDMs === 'friends'}
              onChange={(e) => setSettings({ ...settings, allowDMs: e.target.value as any })}
              className="w-4 h-4 text-primary-600"
            />
            <div className="flex-1">
              <p className="text-text-primary font-medium">Friends Only</p>
              <p className="text-sm text-text-secondary">Only friends can send you DMs</p>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
            <input
              type="radio"
              name="allowDMs"
              value="none"
              checked={settings.allowDMs === 'none'}
              onChange={(e) => setSettings({ ...settings, allowDMs: e.target.value as any })}
              className="w-4 h-4 text-primary-600"
            />
            <div className="flex-1">
              <p className="text-text-primary font-medium">No One</p>
              <p className="text-sm text-text-secondary">Disable all direct messages</p>
            </div>
          </label>
        </div>
      </div>

      {/* Privacy Options */}
      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Privacy Options</h3>
        <div className="space-y-4">
          <label className="flex items-center justify-between p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
            <div className="flex-1">
              <p className="text-text-primary font-medium">Allow Friend Requests</p>
              <p className="text-sm text-text-secondary">Let others send you friend requests</p>
            </div>
            <input
              type="checkbox"
              checked={settings.allowFriendRequests}
              onChange={(e) => setSettings({ ...settings, allowFriendRequests: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
            <div className="flex-1">
              <p className="text-text-primary font-medium">Show Online Status</p>
              <p className="text-sm text-text-secondary">Display your online status to others</p>
            </div>
            <input
              type="checkbox"
              checked={settings.showOnlineStatus}
              onChange={(e) => setSettings({ ...settings, showOnlineStatus: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
            <div className="flex-1">
              <p className="text-text-primary font-medium">Read Receipts</p>
              <p className="text-sm text-text-secondary">Show when you've read messages</p>
            </div>
            <input
              type="checkbox"
              checked={settings.readReceipts}
              onChange={(e) => setSettings({ ...settings, readReceipts: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded"
            />
          </label>
        </div>
      </div>

      {/* Blocked Users */}
      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Blocked Users</h3>
        {blockedUsers.length === 0 ? (
          <p className="text-text-secondary">You haven't blocked anyone yet.</p>
        ) : (
          <div className="space-y-2">
            {blockedUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border-primary"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-semibold">
                    {user.username[0].toUpperCase()}
                  </div>
                  <span className="text-text-primary">{user.username}</span>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleUnblock(user.id)}
                >
                  Unblock
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Button onClick={handleSave} disabled={isLoading}>
        {isLoading ? 'Saving...' : 'Save Changes'}
      </Button>
    </div>
  );
}
