import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { dmsApi, DMConversation, DirectMessage } from '../../lib/dmsApi';
import { socket } from '../../lib/socket';
import { useAuthStore } from '../../stores/authStore';
import { DMListSkeleton } from '../../components/SkeletonLoader';

export default function DMsPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.user);
  const [conversations, setConversations] = useState<DMConversation[]>([]);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (userId) {
      loadMessages(userId);
      markAllAsRead(userId);
    }
  }, [userId]);

  useEffect(() => {
    socket.on('dm:message', handleNewMessage);
    socket.on('dm:update', handleMessageUpdate);
    socket.on('dm:delete', handleMessageDelete);
    socket.on('dm:typing', handleTyping);
    socket.on('dm:stop-typing', handleStopTyping);
    socket.on('dm:read', handleMessageRead);

    return () => {
      socket.off('dm:message', handleNewMessage);
      socket.off('dm:update', handleMessageUpdate);
      socket.off('dm:delete', handleMessageDelete);
      socket.off('dm:typing', handleTyping);
      socket.off('dm:stop-typing', handleStopTyping);
      socket.off('dm:read', handleMessageRead);
    };
  }, [userId]);

  const loadConversations = async () => {
    try {
      const response = await dmsApi.getConversations();
      setConversations(response.data);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (otherUserId: string) => {
    try {
      const response = await dmsApi.getDMHistory(otherUserId);
      setMessages(response.data);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const markAllAsRead = async (otherUserId: string) => {
    try {
      await dmsApi.markAllAsRead(otherUserId);
      setConversations((prev) =>
        prev.map((conv) =>
          conv.otherUser.id === otherUserId ? { ...conv, unreadCount: 0 } : conv
        )
      );
    } catch (error) {
      console.error('Failed to mark messages as read:', error);
    }
  };

  const handleNewMessage = (message: DirectMessage) => {
    if (
      (message.senderId === userId && message.receiverId === currentUser?.id) ||
      (message.receiverId === userId && message.senderId === currentUser?.id)
    ) {
      setMessages((prev) => [...prev, message]);

      if (message.receiverId === currentUser?.id && message.senderId === userId) {
        markAllAsRead(userId!);
      }
    }

    loadConversations();
  };

  const handleMessageUpdate = (message: DirectMessage) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === message.id ? message : m))
    );
  };

  const handleMessageDelete = ({ id }: { id: string }) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const handleTyping = ({ userId: typingUserId }: { userId: string }) => {
    if (typingUserId === userId) {
      setIsTyping(true);
    }
  };

  const handleStopTyping = ({ userId: typingUserId }: { userId: string }) => {
    if (typingUserId === userId) {
      setIsTyping(false);
    }
  };

  const handleMessageRead = ({ id }: { id: string }) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, read: true } : m))
    );
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !userId) return;

    try {
      await dmsApi.sendDM(userId, messageInput);
      setMessageInput('');
      socket.emit('dm:stop-typing', { receiverId: userId });
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);

    if (e.target.value && userId) {
      socket.emit('dm:typing', { receiverId: userId });
    } else if (userId) {
      socket.emit('dm:stop-typing', { receiverId: userId });
    }
  };

  const selectedConversation = conversations.find((c) => c.otherUser.id === userId);

  if (loading) {
    return (
      <div className="flex h-screen">
        <div className="w-64 bg-background-secondary border-r border-border-primary">
          <DMListSkeleton />
        </div>
        <div className="flex-1 flex items-center justify-center bg-background-primary">
          <div className="text-text-secondary">Select a conversation</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      {/* Conversations List */}
      <div className="w-64 bg-background-secondary border-r border-border-primary overflow-y-auto">
        <div className="p-4 border-b border-border-primary">
          <h2 className="text-xl font-bold text-text-primary">Direct Messages</h2>
        </div>
        <div className="space-y-1 p-2">
          {conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => navigate(`/dms/${conv.otherUser.id}`)}
              className={`w-full p-3 rounded flex items-center space-x-3 hover:bg-background-tertiary transition ${
                userId === conv.otherUser.id ? 'bg-background-tertiary' : ''
              }`}
            >
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-background-tertiary flex items-center justify-center">
                  {conv.otherUser.avatar ? (
                    <img
                      src={conv.otherUser.avatar}
                      alt={conv.otherUser.username}
                      className="w-full h-full rounded-full"
                    />
                  ) : (
                    <span className="text-text-primary font-semibold">
                      {conv.otherUser.username[0].toUpperCase()}
                    </span>
                  )}
                </div>
                <div
                  className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-background-secondary ${
                    conv.otherUser.status === 'ONLINE'
                      ? 'bg-success-500'
                      : conv.otherUser.status === 'IDLE'
                      ? 'bg-warning-500'
                      : conv.otherUser.status === 'DND'
                      ? 'bg-error-500'
                      : 'bg-text-muted'
                  }`}
                />
              </div>
              <div className="flex-1 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-text-primary font-medium">
                    {conv.otherUser.username}
                  </span>
                  {conv.unreadCount > 0 && (
                    <span className="bg-error-500 text-white text-xs rounded-full px-2 py-0.5">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 flex flex-col">
        {userId && selectedConversation ? (
          <>
            {/* Header */}
            <div className="h-16 bg-background-secondary border-b border-border-primary flex items-center px-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-background-tertiary flex items-center justify-center">
                  {selectedConversation.otherUser.avatar ? (
                    <img
                      src={selectedConversation.otherUser.avatar}
                      alt={selectedConversation.otherUser.username}
                      className="w-full h-full rounded-full"
                    />
                  ) : (
                    <span className="text-text-primary font-semibold">
                      {selectedConversation.otherUser.username[0].toUpperCase()}
                    </span>
                  )}
                </div>
                <span className="text-text-primary font-semibold">
                  {selectedConversation.otherUser.username}
                </span>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background-primary">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.senderId === currentUser?.id ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-md px-4 py-2 rounded-lg ${
                      message.senderId === currentUser?.id
                        ? 'bg-primary-500 text-white'
                        : 'bg-background-secondary text-text-primary'
                    }`}
                  >
                    <p>{message.content}</p>
                    <div className="text-xs opacity-70 mt-1">
                      {new Date(message.createdAt).toLocaleTimeString()}
                      {message.editedAt && ' (edited)'}
                      {message.senderId === currentUser?.id && message.read && ' ✓✓'}
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-background-secondary text-text-primary px-4 py-2 rounded-lg">
                    <span className="italic">typing...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="p-4 bg-background-secondary border-t border-border-primary">
              <input
                type="text"
                value={messageInput}
                onChange={handleInputChange}
                placeholder={`Message @${selectedConversation.otherUser.username}`}
                className="w-full px-4 py-2 bg-background-tertiary text-text-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 placeholder-text-muted"
              />
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-text-secondary bg-background-primary">
            <p>Select a conversation to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
}
