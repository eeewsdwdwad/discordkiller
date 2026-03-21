import { useState, useEffect } from 'react';
import { X, Pin } from 'lucide-react';
import { api } from '../lib/api';

interface PinnedMessage {
  id: string;
  messageId: string;
  pinnedAt: string;
  message: {
    id: string;
    content: string;
    createdAt: string;
    user: {
      id: string;
      username: string;
      avatar: string | null;
    };
  };
  user: {
    id: string;
    username: string;
    avatar: string | null;
  };
}

interface PinnedMessagesProps {
  channelId: string;
  onClose: () => void;
  onUnpin?: (messageId: string) => void;
  canManagePins: boolean;
}

export default function PinnedMessages({
  channelId,
  onClose,
  onUnpin,
  canManagePins,
}: PinnedMessagesProps) {
  const [pinnedMessages, setPinnedMessages] = useState<PinnedMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPinnedMessages();
  }, [channelId]);

  const fetchPinnedMessages = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/channels/${channelId}/pins`);
      setPinnedMessages(response.data);
    } catch (error) {
      console.error('Failed to fetch pinned messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnpin = async (messageId: string) => {
    try {
      await api.delete(`/api/messages/${messageId}/unpin`);
      setPinnedMessages((prev) => prev.filter((pm) => pm.messageId !== messageId));
      onUnpin?.(messageId);
    } catch (error) {
      console.error('Failed to unpin message:', error);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <Pin className="w-5 h-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-white">
              Pinned Messages
            </h2>
            <span className="text-sm text-gray-400">
              ({pinnedMessages.length}/500)
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
            </div>
          ) : pinnedMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-gray-400">
              <Pin className="w-12 h-12 mb-2 opacity-50" />
              <p>No pinned messages</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pinnedMessages.map((pin) => (
                <div
                  key={pin.id}
                  className="bg-gray-700 rounded-lg p-4 hover:bg-gray-650 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={
                        pin.message.user.avatar ||
                        `https://ui-avatars.com/api/?name=${pin.message.user.username}`
                      }
                      alt={pin.message.user.username}
                      className="w-10 h-10 rounded-full"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-white">
                          {pin.message.user.username}
                        </span>
                        <span className="text-xs text-gray-400">
                          {formatDate(pin.message.createdAt)}
                        </span>
                      </div>
                      <p className="text-gray-300 break-words">
                        {pin.message.content}
                      </p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                        <Pin className="w-3 h-3" />
                        <span>
                          Pinned by {pin.user.username} on{' '}
                          {formatDate(pin.pinnedAt)}
                        </span>
                      </div>
                    </div>
                    {canManagePins && (
                      <button
                        onClick={() => handleUnpin(pin.messageId)}
                        className="text-gray-400 hover:text-red-400 transition-colors"
                        title="Unpin message"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
