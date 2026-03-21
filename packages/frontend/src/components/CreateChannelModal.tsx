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
    nsfw: false,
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
        nsfw: formData.nsfw,
      });
      setFormData({ name: '', type: 'TEXT', nsfw: false });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create channel');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({ name: '', type: 'TEXT', nsfw: false });
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create Channel">
      <form onSubmit={handleSubmit} className="space-y-4" aria-label="Create channel form">
        <fieldset>
          <legend className="block text-sm font-medium text-gray-300 mb-2">
            Channel Type
          </legend>
          <div className="flex gap-2" role="group" aria-label="Channel type selection">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'TEXT' })}
              className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${
                formData.type === 'TEXT'
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-gray-700 border-gray-600 text-gray-300 hover:border-gray-500'
              }`}
              aria-pressed={formData.type === 'TEXT'}
              aria-label="Text channel"
            >
              <span aria-hidden="true">#</span> Text
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'VOICE' })}
              className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${
                formData.type === 'VOICE'
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-gray-700 border-gray-600 text-gray-300 hover:border-gray-500'
              }`}
              aria-pressed={formData.type === 'VOICE'}
              aria-label="Voice channel"
            >
              <span aria-hidden="true">🔊</span> Voice
            </button>
          </div>
        </fieldset>

        <Input
          label="Channel Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="general"
          required
          fullWidth
          helperText="Use lowercase letters, numbers, and hyphens only"
        />

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="nsfw-toggle"
            checked={formData.nsfw}
            onChange={(e) => setFormData({ ...formData, nsfw: e.target.checked })}
            className="w-4 h-4 text-indigo-600 bg-gray-700 border-gray-600 rounded focus:ring-indigo-500"
          />
          <label htmlFor="nsfw-toggle" className="text-sm text-gray-300">
            Mark as NSFW (Age-restricted)
          </label>
        </div>

        {error && (
          <div
            className="p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-500 text-sm"
            role="alert"
            aria-live="assertive"
          >
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <Button type="submit" disabled={isLoading} fullWidth aria-label={isLoading ? 'Creating channel' : 'Create channel'}>
            {isLoading ? 'Creating...' : 'Create Channel'}
          </Button>
          <Button type="button" variant="secondary" onClick={handleClose} aria-label="Cancel channel creation">
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
