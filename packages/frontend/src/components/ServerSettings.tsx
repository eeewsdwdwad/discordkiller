import { useState, useEffect } from 'react';
import { useServerStore } from '../stores/serverStore';
import { Modal, Input, Button } from '../components';
import axios from 'axios';

interface ServerSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  serverId: string;
}

export function ServerSettings({ isOpen, onClose, serverId }: ServerSettingsProps) {
  const { currentServer, updateServer, deleteServer } = useServerStore();
  const [formData, setFormData] = useState({
    name: currentServer?.name || '',
    icon: currentServer?.icon || '',
    vanityUrl: currentServer?.vanityUrl || '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [vanityUrlStatus, setVanityUrlStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'error'>('idle');
  const [boostLevel, setBoostLevel] = useState(0);
  const [checkTimeout, setCheckTimeout] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isOpen && currentServer) {
      setFormData({
        name: currentServer.name || '',
        icon: currentServer.icon || '',
        vanityUrl: currentServer.vanityUrl || '',
      });
      fetchBoostLevel();
    }
  }, [isOpen, currentServer]);

  useEffect(() => {
    if (checkTimeout) {
      clearTimeout(checkTimeout);
    }

    if (formData.vanityUrl && formData.vanityUrl !== currentServer?.vanityUrl) {
      setVanityUrlStatus('checking');
      const timeout = setTimeout(() => {
        checkVanityUrlAvailability(formData.vanityUrl);
      }, 500);
      setCheckTimeout(timeout);
    } else if (formData.vanityUrl === currentServer?.vanityUrl) {
      setVanityUrlStatus('idle');
    } else {
      setVanityUrlStatus('idle');
    }

    return () => {
      if (checkTimeout) clearTimeout(checkTimeout);
    };
  }, [formData.vanityUrl]);

  const fetchBoostLevel = async () => {
    try {
      const response = await axios.get(`/api/subscriptions/servers/${serverId}/boosts`);
      const boosts = response.data;
      const level = boosts.length >= 7 ? 3 : boosts.length >= 3 ? 2 : boosts.length >= 1 ? 1 : 0;
      setBoostLevel(level);
    } catch (err) {
      console.error('Failed to fetch boost level:', err);
    }
  };

  const checkVanityUrlAvailability = async (vanityUrl: string) => {
    try {
      const response = await axios.post('/api/servers/vanity/check', { vanityUrl });
      setVanityUrlStatus(response.data.available ? 'available' : 'taken');
    } catch (err) {
      setVanityUrlStatus('error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await updateServer(serverId, {
        name: formData.name !== currentServer?.name ? formData.name : undefined,
        icon: formData.icon || null,
        vanityUrl: formData.vanityUrl !== currentServer?.vanityUrl ? (formData.vanityUrl || null) : undefined,
      });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update server');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
      return;
    }

    setIsLoading(true);
    try {
      await deleteServer(serverId);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete server');
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: currentServer?.name || '',
      icon: currentServer?.icon || '',
      vanityUrl: currentServer?.vanityUrl || '',
    });
    setError('');
    setShowDeleteConfirm(false);
    setVanityUrlStatus('idle');
    onClose();
  };

  const getVanityUrlHelperText = () => {
    if (boostLevel < 3) {
      return `Requires Server Boost Level 3 (currently Level ${boostLevel})`;
    }
    if (vanityUrlStatus === 'checking') {
      return 'Checking availability...';
    }
    if (vanityUrlStatus === 'available') {
      return '✓ Available';
    }
    if (vanityUrlStatus === 'taken') {
      return '✗ Already taken';
    }
    if (vanityUrlStatus === 'error') {
      return 'Error checking availability';
    }
    return 'Custom invite URL (e.g., nexus.app/my-server)';
  };

  const getVanityUrlColor = () => {
    if (boostLevel < 3) return 'text-gray-500';
    if (vanityUrlStatus === 'available') return 'text-green-500';
    if (vanityUrlStatus === 'taken') return 'text-red-500';
    return 'text-gray-400';
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Server Settings">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Server Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="My Awesome Server"
          required
          fullWidth
        />

        <Input
          label="Server Icon URL"
          value={formData.icon}
          onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
          placeholder="https://example.com/icon.png"
          fullWidth
        />

        <div>
          <Input
            label="Vanity URL"
            value={formData.vanityUrl}
            onChange={(e) => setFormData({ ...formData, vanityUrl: e.target.value.toLowerCase() })}
            placeholder="my-server"
            disabled={boostLevel < 3}
            fullWidth
          />
          <p className={`text-xs mt-1 ${getVanityUrlColor()}`}>
            {getVanityUrlHelperText()}
          </p>
          {formData.vanityUrl && boostLevel >= 3 && (
            <p className="text-xs text-gray-400 mt-1">
              Invite URL: {window.location.origin}/invite/{formData.vanityUrl}
            </p>
          )}
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-500 text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <Button type="submit" disabled={isLoading} fullWidth>
            {isLoading ? 'Saving...' : 'Save Changes'}
          </Button>
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
        </div>

        <div className="pt-4 border-t border-gray-700">
          <h3 className="text-sm font-semibold text-red-400 mb-2">Danger Zone</h3>
          <p className="text-xs text-gray-400 mb-3">
            {showDeleteConfirm
              ? 'Are you sure? This action cannot be undone.'
              : 'Permanently delete this server and all its data.'}
          </p>
          <Button
            type="button"
            variant="danger"
            onClick={handleDelete}
            disabled={isLoading}
            fullWidth
          >
            {showDeleteConfirm ? 'Confirm Delete' : 'Delete Server'}
          </Button>
          {showDeleteConfirm && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowDeleteConfirm(false)}
              className="mt-2"
              fullWidth
            >
              Cancel Delete
            </Button>
          )}
        </div>
      </form>
    </Modal>
  );
}
