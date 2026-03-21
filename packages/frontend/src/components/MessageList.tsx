import { useEffect, useRef, useState } from 'react';
import { useMessageStore } from '../stores/messageStore';
import { useAuthStore } from '../stores/authStore';
import { UserAvatar } from './UserAvatar';

interface MessageListProps {
  channelId: string;
}

export function MessageList({ channelId }: MessageListProps) {
  const { messages, fetchMessages, isLoading } = useMessageStore();
  const { user } = useAuthStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const channelMessages = messages[channelId] || [];

  useEffect(() => {
    if (channelId) {
      fetchMessages(channelId);
    }
  }, [channelId, fetchMessages]);

  useEffect(() => {
    scrollToBottom();
  }, [channelMessages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleEdit = (messageId: string, content: string) => {
    setEditingId(messageId);
    setEditContent(content);
  };

  const handleSaveEdit = async (messageId: string) => {
    try {
      await useMessageStore.getState().updateMessage(messageId, editContent);
      setEditingId(null);
      setEditContent('');
    } catch (error) {
      console.error('Failed to update message:', error);
    }
  };

  const handleDelete = async (messageId: string) => {
    if (!confirm('Are you sure you want to delete this message?')) return;

    try {
      await useMessageStore.getState().deleteMessage(messageId);
    } catch (error) {
      console.error('Failed to delete message:', error);
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-gray-400">Loading messages...</div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {channelMessages.map((message) => (
        <div key={message.id} className="flex gap-3 hover:bg-gray-700/30 p-2 rounded group">
          <UserAvatar
            username={message.user.username}
            avatar={message.user.avatar}
            status={message.user.status as any}
            size="md"
            showStatus
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-semibold text-white">{message.user.username}</span>
              <span className="text-xs text-gray-400">{formatTime(message.createdAt)}</span>
              {message.editedAt && (
                <span className="text-xs text-gray-500">(edited)</span>
              )}
            </div>
            {editingId === message.id ? (
              <div className="mt-1">
                <input
                  type="text"
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveEdit(message.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  autoFocus
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => handleSaveEdit(message.id)}
                    className="px-3 py-1 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-gray-300 mt-1 break-words">{message.content}</p>
            )}
            {user?.id === message.userId && !editingId && (
              <div className="opacity-0 group-hover:opacity-100 transition-opacity mt-1 flex gap-2">
                <button
                  onClick={() => handleEdit(message.id, message.content)}
                  className="text-xs text-gray-400 hover:text-white"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(message.id)}
                  className="text-xs text-red-400 hover:text-red-300"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
}
