import { useState } from 'react';
import { useChannelStore } from '../stores/channelStore';
import { Modal, Input, Button } from '../components';

interface CreateChannelModalProps {
  isOpen: boolean;
  onClose: () => void;
  serverId: string;
}

export function CreateChannelModal({ isOpen, onClose, serverId }: CreateChannelModalProps) {
  const { createChannel } = useChannelStore();
  const [formData, setFormData] = useState({
    name: '',
    type: 'TEXT' as 'TEXT' | 'VOICE',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await createChannel(serverId, {
        name: formData.name.toLowerCase().replace(/\s+/g, '-'),
        type: formData.type,
      });
      setFormData({ name: '', type: 'TEXT' });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create channel');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({ name: '', type: 'TEXT' });
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create Channel">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Channel Type
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'TEXT' })}
              className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${
                formData.type === 'TEXT'
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-gray-700 border-gray-600 text-gray-300 hover:border-gray-500'
              }`}
            >
              # Text
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'VOICE' })}
              className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${
                formData.type === 'VOICE'
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-gray-700 border-gray-600 text-gray-300 hover:border-gray-500'
              }`}
            >
              🔊 Voice
            </button>
          </div>
        </div>

        <Input
          label="Channel Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="general"
          required
          fullWidth
          helperText="Use lowercase letters, numbers, and hyphens only"
        />

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-500 text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <Button type="submit" disabled={isLoading} fullWidth>
            {isLoading ? 'Creating...' : 'Create Channel'}
          </Button>
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
