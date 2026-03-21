import React, { useState, useEffect, useRef } from 'react';
import { X, Hash, Archive, MoreVertical } from 'lucide-react';
import axios from 'axios';

interface Message {
  id: string;
  content: string;
  createdAt: string;
  editedAt: string | null;
  user: {
    id: string;
    username: string;
    avatar: string | null;
    status: string;
  };
}

interface Thread {
  id: string;
  channelId: string;
  parentMessageId: string;
  name: string | null;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ThreadViewProps {
  threadId: string;
  onClose: () => void;
  socket: any;
}

export const ThreadView: React.FC<ThreadViewProps> = ({
  threadId,
  onClose,
  socket,
}) => {
  const [thread, setThread] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadThread();
    loadMessages();

    // Join thread room
    socket?.emit('thread:join', threadId);

    // Listen for new messages
    socket?.on('thread:message', handleNewMessage);

    return () => {
      socket?.emit('thread:leave', threadId);
      socket?.off('thread:message', handleNewMessage);
    };
  }, [threadId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadThread = async () => {
    try {
      const response = await axios.get(`/api/threads/${threadId}`);
      setThread(response.data);
    } catch (error) {
      console.error('Failed to load thread:', error);
    }
  };

  const loadMessages = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/threads/${threadId}/messages`);
      setMessages(response.data);
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNewMessage = (message: Message) => {
    setMessages((prev) => [...prev, message]);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    try {
      setSending(true);
      await axios.post(`/api/threads/${threadId}/messages`, {
        content: newMessage.trim(),
      });
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Hash className="w-5 h-5 text-gray-500" />
          <h2 className="font-semibold text-gray-900 dark:text-white">
            {thread?.name || 'Thread'}
          </h2>
          {thread?.archived && (
            <span className="px-2 py-0.5 text-xs bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded">
              Archived
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
            title="More options"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className="flex gap-3">
            <div className="flex-shrink-0">
              {message.user.avatar ? (
                <img
                  src={message.user.avatar}
                  alt={message.user.username}
                  className="w-10 h-10 rounded-full"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                  {message.user.username[0].toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="font-semibold text-gray-900 dark:text-white">
                  {message.user.username}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {formatTime(message.createdAt)}
                </span>
                {message.editedAt && (
                  <span className="text-xs text-gray-400 dark:text-gray-500">
                    (edited)
                  </span>
                )}
              </div>
              <p className="text-gray-800 dark:text-gray-200 mt-1 break-words">
                {message.content}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      {!thread?.archived && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <form onSubmit={sendMessage}>
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Reply to thread..."
              disabled={sending}
              className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            />
          </form>
        </div>
      )}
    </div>
  );
};
