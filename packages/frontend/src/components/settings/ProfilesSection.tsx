import { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import api from '../../lib/api';
import { Input, Button } from '../index';

export function ProfilesSection() {
  const { user, setUser } = useAuthStore();
  const [bio, setBio] = useState(user?.bio || '');
  const [customStatus, setCustomStatus] = useState(user?.customStatus || '');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setIsLoading(true);

    try {
      const response = await api.patch('/users/me', {
        bio,
        customStatus,
      });
      setUser(response.data);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to update profile'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Profiles</h2>
        <p className="text-text-secondary">Customize how you appear to others</p>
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

      <form onSubmit={handleSave} className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Profile Customization</h3>
        <div className="space-y-4">
          <div>
            <label htmlFor="custom-status" className="block text-xs font-bold uppercase text-text-secondary mb-1">
              Custom Status
            </label>
            <Input
              id="custom-status"
              value={customStatus}
              onChange={(e) => setCustomStatus(e.target.value)}
              placeholder="What's on your mind?"
              fullWidth
              disabled={isLoading}
              maxLength={128}
            />
            <p className="mt-1 text-sm text-text-muted">
              {customStatus.length}/128 characters
            </p>
          </div>

          <div>
            <label htmlFor="bio" className="block text-xs font-bold uppercase text-text-secondary mb-1">
              Bio
            </label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about yourself..."
              className="w-full bg-background-tertiary text-text-primary border border-border-secondary rounded-md px-3 py-2 text-base transition-default placeholder:text-text-muted focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 disabled:bg-background-secondary disabled:text-text-disabled disabled:cursor-not-allowed"
              rows={4}
              disabled={isLoading}
              maxLength={500}
            />
            <p className="mt-1 text-sm text-text-muted">
              {bio.length}/500 characters
            </p>
          </div>

          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>

      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Profile Banner</h3>
        <p className="text-text-secondary mb-4">
          Profile banners are available for NEXUS Premium subscribers.
        </p>
        <Button variant="secondary" disabled>
          Upgrade to Premium
        </Button>
      </div>
    </div>
  );
}
