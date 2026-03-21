import { useState } from 'react';
import { useServerStore } from '../stores/serverStore';
import { Modal, Input, Button } from '../components';

interface CreateServerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateServerModal({ isOpen, onClose }: CreateServerModalProps) {
  const { createServer } = useServerStore();
  const [formData, setFormData] = useState({
    name: '',
    icon: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await createServer({
        name: formData.name,
        icon: formData.icon || undefined,
      });
      setFormData({ name: '', icon: '' });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create server');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({ name: '', icon: '' });
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create Server">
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
          label="Server Icon URL (Optional)"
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
            {isLoading ? 'Creating...' : 'Create Server'}
          </Button>
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
