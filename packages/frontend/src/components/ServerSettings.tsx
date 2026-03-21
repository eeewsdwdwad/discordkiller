import { useState } from 'react';
import { useServerStore } from '../stores/serverStore';
import { Modal, Input, Button } from '../components';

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
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await updateServer(serverId, {
        name: formData.name !== currentServer?.name ? formData.name : undefined,
        icon: formData.icon || null,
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
    });
    setError('');
    setShowDeleteConfirm(false);
    onClose();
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
