import React, { useState, useEffect } from 'react';
import { Forward, X, Hash } from 'lucide-react';
import axios from 'axios';

interface Channel {
  id: string;
  name: string;
  serverId: string;
  serverName?: string;
}

interface ForwardModalProps {
  messageId: string;
  messageContent: string;
  onClose: () => void;
  onForwarded?: () => void;
}

export const ForwardModal: React.FC<ForwardModalProps> = ({
  messageId,
  messageContent,
  onClose,
  onForwarded,
}) => {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannelId, setSelectedChannelId] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [forwarding, setForwarding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchChannels();
  }, []);

  const fetchChannels = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/servers');
      const allChannels: Channel[] = [];

      response.data.forEach((server: any) => {
        server.channels?.forEach((channel: any) => {
          if (channel.type === 'TEXT') {
            allChannels.push({
              id: channel.id,
              name: channel.name,
              serverId: server.id,
              serverName: server.name,
            });
          }
        });
      });

      setChannels(allChannels);
    } catch (err) {
      console.error('Failed to fetch channels:', err);
      setError('Failed to load channels');
    } finally {
      setLoading(false);
    }
  };

  const handleForward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChannelId || forwarding) return;

    try {
      setForwarding(true);
      setError('');

      await axios.post(`/api/messages/${messageId}/forward`, {
        targetChannelId: selectedChannelId,
        comment: comment.trim() || undefined,
      });

      onForwarded?.();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to forward message');
    } finally {
      setForwarding(false);
    }
  };

  // Group channels by server
  const channelsByServer = channels.reduce((acc, channel) => {
    const serverName = channel.serverName || 'Unknown Server';
    if (!acc[serverName]) {
      acc[serverName] = [];
    }
    acc[serverName].push(channel);
    return acc;
  }, {} as Record<string, Channel[]>);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Forward className="w-5 h-5" />
            Forward Message
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-4 p-3 bg-gray-100 dark:bg-gray-700 rounded">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Message to forward:</p>
          <p className="text-sm text-gray-900 dark:text-white line-clamp-3">
            {messageContent}
          </p>
        </div>

        <form onSubmit={handleForward}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Channel
            </label>
            {loading ? (
              <div className="text-sm text-gray-500 dark:text-gray-400 py-2">
                Loading channels...
              </div>
            ) : channels.length === 0 ? (
              <div className="text-sm text-gray-500 dark:text-gray-400 py-2">
                No channels available
              </div>
            ) : (
              <select
                value={selectedChannelId}
                onChange={(e) => setSelectedChannelId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
              >
                <option value="">Choose a channel...</option>
                {Object.entries(channelsByServer).map(([serverName, serverChannels]) => (
                  <optgroup key={serverName} label={serverName}>
                    {serverChannels.map((channel) => (
                      <option key={channel.id} value={channel.id}>
                        # {channel.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Add Comment (optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment to the forwarded message..."
              maxLength={500}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {comment.length}/500 characters
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedChannelId || forwarding || loading}
              className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {forwarding ? 'Forwarding...' : 'Forward'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
