import React, { useEffect, useState } from 'react';
import { Bell, Volume2, VolumeX, Monitor, MonitorOff, X } from 'lucide-react';
import { useNotificationStore } from '../stores/notificationStore';
import { Modal } from './Modal';
import { Button } from './Button';
import { Input } from './Input';

interface NotificationSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  serverId?: string;
  channelId?: string;
  title?: string;
}

export const NotificationSettings: React.FC<NotificationSettingsProps> = ({
  isOpen,
  onClose,
  serverId,
  channelId,
  title = 'Notification Settings',
}) => {
  const { settings, fetchSettings, updateSettings, requestPermission } = useNotificationStore();
  const [level, setLevel] = useState<'ALL' | 'MENTIONS' | 'NONE'>('ALL');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState('');
  const [muteUntil, setMuteUntil] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [desktopEnabled, setDesktopEnabled] = useState(true);
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchSettings(serverId, channelId);
      setPermissionGranted(
        'Notification' in window && Notification.permission === 'granted'
      );
    }
  }, [isOpen, serverId, channelId, fetchSettings]);

  useEffect(() => {
    const currentSettings = settings.find(
      (s) =>
        s.serverId === (serverId || null) && s.channelId === (channelId || null)
    );

    if (currentSettings) {
      setLevel(currentSettings.level);
      setKeywords(currentSettings.keywords);
      setMuteUntil(currentSettings.muteUntil || '');
      setSoundEnabled(currentSettings.soundEnabled);
      setDesktopEnabled(currentSettings.desktopEnabled);
    }
  }, [settings, serverId, channelId]);

  const handleSave = async () => {
    try {
      await updateSettings({
        serverId,
        channelId,
        level,
        keywords,
        muteUntil: muteUntil || undefined,
        soundEnabled,
        desktopEnabled,
      });
      onClose();
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const handleRequestPermission = async () => {
    const granted = await requestPermission();
    setPermissionGranted(granted);
  };

  const addKeyword = () => {
    if (keywordInput.trim() && !keywords.includes(keywordInput.trim())) {
      setKeywords([...keywords, keywordInput.trim()]);
      setKeywordInput('');
    }
  };

  const removeKeyword = (keyword: string) => {
    setKeywords(keywords.filter((k) => k !== keyword));
  };

  const getMuteOptions = () => {
    const now = new Date();
    return [
      { label: 'For 15 minutes', value: new Date(now.getTime() + 15 * 60000).toISOString() },
      { label: 'For 1 hour', value: new Date(now.getTime() + 60 * 60000).toISOString() },
      { label: 'For 8 hours', value: new Date(now.getTime() + 8 * 60 * 60000).toISOString() },
      { label: 'For 24 hours', value: new Date(now.getTime() + 24 * 60 * 60000).toISOString() },
      { label: 'Until I turn it back on', value: new Date('2099-12-31').toISOString() },
    ];
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-6">
        {/* Browser Permission */}
        {!permissionGranted && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
            <p className="text-sm text-yellow-400 mb-2">
              Desktop notifications are disabled. Enable them to receive notifications.
            </p>
            <Button onClick={handleRequestPermission} variant="secondary" size="sm">
              Enable Notifications
            </Button>
          </div>
        )}

        {/* Notification Level */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Notification Level
          </label>
          <div className="space-y-2">
            <label className="flex items-center gap-3 p-3 bg-gray-750 rounded-lg cursor-pointer hover:bg-gray-700">
              <input
                type="radio"
                name="level"
                value="ALL"
                checked={level === 'ALL'}
                onChange={(e) => setLevel(e.target.value as any)}
                className="text-blue-500"
              />
              <div>
                <div className="text-white font-medium">All Messages</div>
                <div className="text-sm text-gray-400">
                  Get notified for every message
                </div>
              </div>
            </label>
            <label className="flex items-center gap-3 p-3 bg-gray-750 rounded-lg cursor-pointer hover:bg-gray-700">
              <input
                type="radio"
                name="level"
                value="MENTIONS"
                checked={level === 'MENTIONS'}
                onChange={(e) => setLevel(e.target.value as any)}
                className="text-blue-500"
              />
              <div>
                <div className="text-white font-medium">Only Mentions</div>
                <div className="text-sm text-gray-400">
                  Only when someone mentions you
                </div>
              </div>
            </label>
            <label className="flex items-center gap-3 p-3 bg-gray-750 rounded-lg cursor-pointer hover:bg-gray-700">
              <input
                type="radio"
                name="level"
                value="NONE"
                checked={level === 'NONE'}
                onChange={(e) => setLevel(e.target.value as any)}
                className="text-blue-500"
              />
              <div>
                <div className="text-white font-medium">Nothing</div>
                <div className="text-sm text-gray-400">No notifications</div>
              </div>
            </label>
          </div>
        </div>

        {/* Keywords */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Keyword Notifications
          </label>
          <div className="flex gap-2 mb-2">
            <Input
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
              placeholder="Add keyword..."
            />
            <Button onClick={addKeyword} variant="secondary">
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {keywords.map((keyword) => (
              <span
                key={keyword}
                className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm"
              >
                {keyword}
                <button
                  onClick={() => removeKeyword(keyword)}
                  className="hover:text-blue-300"
                >
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Mute */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Mute Notifications
          </label>
          <select
            value={muteUntil}
            onChange={(e) => setMuteUntil(e.target.value)}
            className="w-full bg-gray-750 text-white rounded-lg px-4 py-2 border border-gray-600 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Not muted</option>
            {getMuteOptions().map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Sound & Desktop */}
        <div className="space-y-3">
          <label className="flex items-center justify-between p-3 bg-gray-750 rounded-lg cursor-pointer hover:bg-gray-700">
            <div className="flex items-center gap-3">
              {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
              <div>
                <div className="text-white font-medium">Sound</div>
                <div className="text-sm text-gray-400">Play notification sound</div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="w-5 h-5"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-gray-750 rounded-lg cursor-pointer hover:bg-gray-700">
            <div className="flex items-center gap-3">
              {desktopEnabled ? <Monitor size={20} /> : <MonitorOff size={20} />}
              <div>
                <div className="text-white font-medium">Desktop Notifications</div>
                <div className="text-sm text-gray-400">
                  Show desktop notifications
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={desktopEnabled}
              onChange={(e) => setDesktopEnabled(e.target.checked)}
              className="w-5 h-5"
              disabled={!permissionGranted}
            />
          </label>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t border-gray-700">
          <Button onClick={onClose} variant="secondary">
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Settings</Button>
        </div>
      </div>
    </Modal>
  );
};
