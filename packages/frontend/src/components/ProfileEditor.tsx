import { useState } from 'react';
import { UserStatus } from '@nexus/shared';
import { useUserStore } from '../stores/userStore';
import { Input } from './Input';
import { Button } from './Button';
import { UserAvatar } from './UserAvatar';

interface ProfileEditorProps {
  onClose?: () => void;
}

export function ProfileEditor({ onClose }: ProfileEditorProps) {
  const { currentUser, updateProfile, isLoading } = useUserStore();
  const [formData, setFormData] = useState({
    username: currentUser?.username || '',
    bio: currentUser?.bio || '',
    avatar: currentUser?.avatar || '',
    status: currentUser?.status || UserStatus.ONLINE,
    customStatus: currentUser?.customStatus || '',
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await updateProfile({
        username: formData.username !== currentUser?.username ? formData.username : undefined,
        bio: formData.bio || null,
        avatar: formData.avatar || null,
        status: formData.status,
        customStatus: formData.customStatus || null,
      });
      onClose?.();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update profile');
    }
  };

  if (!currentUser) return null;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex justify-center">
        <UserAvatar
          username={formData.username}
          avatar={formData.avatar}
          status={formData.status}
          size="xl"
          showStatus
        />
      </div>

      <Input
        label="Username"
        value={formData.username}
        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
        placeholder="Enter username"
        required
      />

      <Input
        label="Avatar URL"
        value={formData.avatar}
        onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
        placeholder="https://example.com/avatar.jpg"
      />

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Bio
        </label>
        <textarea
          value={formData.bio}
          onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
          placeholder="Tell us about yourself..."
          maxLength={500}
          rows={4}
          className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
        />
        <p className="text-xs text-gray-400 mt-1">{formData.bio.length}/500</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Status
        </label>
        <select
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value as UserStatus })}
          className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        >
          <option value={UserStatus.ONLINE}>Online</option>
          <option value={UserStatus.IDLE}>Idle</option>
          <option value={UserStatus.DND}>Do Not Disturb</option>
          <option value={UserStatus.OFFLINE}>Offline</option>
        </select>
      </div>

      <Input
        label="Custom Status"
        value={formData.customStatus}
        onChange={(e) => setFormData({ ...formData, customStatus: e.target.value })}
        placeholder="What's on your mind?"
        maxLength={128}
      />

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-500 text-sm">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading ? 'Saving...' : 'Save Changes'}
        </Button>
        {onClose && (
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
