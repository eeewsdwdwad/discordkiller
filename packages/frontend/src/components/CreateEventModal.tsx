import { useState } from 'react';
import { X, Calendar, MapPin, Image as ImageIcon } from 'lucide-react';
import { useEventStore } from '../stores/eventStore';
import { EventType } from '../types/event';
import { Button } from './Button';
import { Input } from './Input';

interface CreateEventModalProps {
  serverId: string;
  channels: Array<{ id: string; name: string; type: string }>;
  onClose: () => void;
}

export const CreateEventModal = ({ serverId, channels, onClose }: CreateEventModalProps) => {
  const createEvent = useEventStore((state) => state.createEvent);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'VOICE' as EventType,
    channelId: '',
    location: '',
    startTime: '',
    endTime: '',
    coverImage: '',
    recurring: false,
    recurrenceFrequency: 'WEEKLY' as 'DAILY' | 'WEEKLY' | 'MONTHLY',
    recurrenceInterval: 1,
  });

  const voiceChannels = channels.filter((c) => c.type === 'VOICE');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const eventData: any = {
        name: formData.name,
        description: formData.description || undefined,
        type: formData.type,
        startTime: new Date(formData.startTime).toISOString(),
        endTime: formData.endTime ? new Date(formData.endTime).toISOString() : undefined,
        coverImage: formData.coverImage || undefined,
        recurring: formData.recurring,
      };

      if (formData.type === 'EXTERNAL') {
        eventData.location = formData.location;
      } else if (formData.channelId) {
        eventData.channelId = formData.channelId;
      }

      if (formData.recurring) {
        eventData.recurrence = {
          frequency: formData.recurrenceFrequency,
          interval: formData.recurrenceInterval,
        };
      }

      await createEvent(serverId, eventData);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-xl font-semibold text-white">Create Event</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {error && (
            <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-4 py-2 rounded">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Event Name *
            </label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Community Game Night"
              required
              maxLength={100}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Tell people more about the event..."
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Event Type *
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as EventType })}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:border-blue-500"
            >
              <option value="VOICE">Voice Channel</option>
              <option value="STAGE">Stage Channel</option>
              <option value="EXTERNAL">External</option>
            </select>
          </div>

          {formData.type !== 'EXTERNAL' && voiceChannels.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Channel
              </label>
              <select
                value={formData.channelId}
                onChange={(e) => setFormData({ ...formData, channelId: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">Select a channel</option>
                {voiceChannels.map((channel) => (
                  <option key={channel.id} value={channel.id}>
                    {channel.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {formData.type === 'EXTERNAL' && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <MapPin className="w-4 h-4 inline mr-1" />
                Location
              </label>
              <Input
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Where will this event take place?"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Start Time *
              </label>
              <input
                type="datetime-local"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                End Time
              </label>
              <input
                type="datetime-local"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <ImageIcon className="w-4 h-4 inline mr-1" />
              Cover Image URL
            </label>
            <Input
              value={formData.coverImage}
              onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
              placeholder="https://example.com/image.jpg"
              type="url"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="recurring"
              checked={formData.recurring}
              onChange={(e) => setFormData({ ...formData, recurring: e.target.checked })}
              className="w-4 h-4 bg-gray-700 border-gray-600 rounded"
            />
            <label htmlFor="recurring" className="text-sm text-gray-300">
              Recurring event
            </label>
          </div>

          {formData.recurring && (
            <div className="grid grid-cols-2 gap-4 pl-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Frequency
                </label>
                <select
                  value={formData.recurrenceFrequency}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      recurrenceFrequency: e.target.value as 'DAILY' | 'WEEKLY' | 'MONTHLY',
                    })
                  }
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="MONTHLY">Monthly</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Every
                </label>
                <Input
                  type="number"
                  min="1"
                  max="365"
                  value={formData.recurrenceInterval}
                  onChange={(e) =>
                    setFormData({ ...formData, recurrenceInterval: parseInt(e.target.value) })
                  }
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Event'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
