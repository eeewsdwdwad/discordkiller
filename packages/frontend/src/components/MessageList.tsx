import { useEffect, useRef, useState } from 'react';
import { useMessageStore } from '../stores/messageStore';
import { useAuthStore } from '../stores/authStore';
import { UserAvatar } from './UserAvatar';
import { ContextMenu } from './ContextMenu';
import { FilePreview } from './FilePreview';
import { MessageReactions } from './MessageReactions';
import { ReactionPicker } from './ReactionPicker';
import { Embed } from './Embed';
import { getFileDownloadUrl } from '../lib/files-api';

interface MessageListProps {
  channelId: string;
}

export function MessageList({ channelId }: MessageListProps) {
  const { messages, fetchMessages, isLoading, addReaction, removeReaction } = useMessageStore();
  const { user } = useAuthStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [reactionPicker, setReactionPicker] = useState<{
    messageId: string;
    position: { x: number; y: number };
  } | null>(null);
  const [messageContextMenu, setMessageContextMenu] = useState<{
    x: number;
    y: number;
    messageId: string;
    content: string;
    isOwn: boolean;
  } | null>(null);
  const [userContextMenu, setUserContextMenu] = useState<{
    x: number;
    y: number;
    userId: string;
    username: string;
    isOwn: boolean;
  } | null>(null);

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

  const handleContextMenu = (e: React.MouseEvent, messageId: string, content: string, userId: string) => {
    e.preventDefault();
    setMessageContextMenu({
      x: e.clientX,
      y: e.clientY,
      messageId,
      content,
      isOwn: userId === user?.id,
    });
  };

  const handleUserContextMenu = (e: React.MouseEvent, userId: string, username: string) => {
    e.preventDefault();
    e.stopPropagation();
    setUserContextMenu({
      x: e.clientX,
      y: e.clientY,
      userId,
      username,
      isOwn: userId === user?.id,
    });
  };

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const copyMessageId = (messageId: string) => {
    navigator.clipboard.writeText(messageId);
  };

  const copyUserId = (userId: string) => {
    navigator.clipboard.writeText(userId);
  };

  const handleAddReaction = async (messageId: string, emoji: string) => {
    try {
      await addReaction(messageId, emoji);
    } catch (error) {
      console.error('Failed to add reaction:', error);
    }
  };

  const handleRemoveReaction = async (messageId: string, emoji: string) => {
    try {
      await removeReaction(messageId, emoji);
    } catch (error) {
      console.error('Failed to remove reaction:', error);
    }
  };

  const handleShowReactionPicker = (messageId: string, e: React.MouseEvent) => {
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    setReactionPicker({
      messageId,
      position: { x: rect.left, y: rect.top },
    });
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const formatDate = (date: Date) => {
    const messageDate = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (messageDate.toDateString() === today.toDateString()) {
      return 'Today at ' + formatTime(date);
    } else if (messageDate.toDateString() === yesterday.toDateString()) {
      return 'Yesterday at ' + formatTime(date);
    } else {
      return messageDate.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) + ' ' + formatTime(date);
    }
  };

  // Group messages: show full header only if different user or >5 min gap
  const shouldShowHeader = (index: number) => {
    if (index === 0) return true;
    const currentMsg = channelMessages[index];
    const prevMsg = channelMessages[index - 1];

    if (currentMsg.userId !== prevMsg.userId) return true;

    const timeDiff = new Date(currentMsg.createdAt).getTime() - new Date(prevMsg.createdAt).getTime();
    return timeDiff > 5 * 60 * 1000; // 5 minutes
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-gray-400">Loading messages...</div>
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 overflow-y-auto p-4">
        {channelMessages.map((message, index) => {
          const showHeader = shouldShowHeader(index);

          return (
            <div
              key={message.id}
              className={`flex gap-3 hover:bg-gray-800/50 px-4 py-0.5 group relative ${showHeader ? 'mt-4' : ''}`}
              onContextMenu={(e) => handleContextMenu(e, message.id, message.content, message.userId)}
            >
              {showHeader ? (
                <>
                  <UserAvatar
                    username={message.user.username}
                    avatar={message.user.avatar}
                    status={message.user.status as any}
                    size="md"
                    showStatus
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span
                        className="font-semibold text-white hover:underline cursor-pointer"
                        onContextMenu={(e) => handleUserContextMenu(e, message.userId, message.user.username)}
                      >
                        {message.user.username}
                      </span>
                      <span className="text-xs text-gray-400">{formatDate(message.createdAt)}</span>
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
                      <>
                        <p className="text-gray-100 break-words leading-snug">{message.content}</p>
                        {(message as any).files && (message as any).files.length > 0 && (
                          <div className="mt-2 space-y-2">
                            {(message as any).files.map((file: any) => (
                              <FilePreview
                                key={file.id}
                                file={file}
                                downloadUrl={getFileDownloadUrl(file.id)}
                              />
                            ))}
                          </div>
                        )}
                        {(message as any).embeds && (message as any).embeds.length > 0 && (
                          <div className="space-y-2">
                            {(message as any).embeds.map((embed: any, idx: number) => (
                              <Embed key={idx} embed={embed} />
                            ))}
                          </div>
                        )}
                        <MessageReactions
                          reactions={(message as any).reactions || []}
                          onAdd={(emoji) => handleAddReaction(message.id, emoji)}
                          onRemove={(emoji) => handleRemoveReaction(message.id, emoji)}
                          onShowPicker={(e) => handleShowReactionPicker(message.id, e)}
                        />
                      </>
                    )}
                    {user?.id === message.userId && !editingId && (
                      <div className="absolute top-0 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800 border border-gray-700 rounded shadow-lg flex">
                        <button
                          onClick={() => handleEdit(message.id, message.content)}
                          className="px-2 py-1 text-xs text-gray-300 hover:text-white hover:bg-gray-700"
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDelete(message.id)}
                          className="px-2 py-1 text-xs text-gray-300 hover:text-red-400 hover:bg-gray-700"
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="w-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-xs text-gray-500">{formatTime(message.createdAt)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    {editingId === message.id ? (
                      <div>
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
                      <>
                        <p className="text-gray-100 break-words leading-snug">
                          {message.content}
                          {message.editedAt && (
                            <span className="text-xs text-gray-500 ml-1">(edited)</span>
                          )}
                        </p>
                        {(message as any).files && (message as any).files.length > 0 && (
                          <div className="mt-2 space-y-2">
                            {(message as any).files.map((file: any) => (
                              <FilePreview
                                key={file.id}
                                file={file}
                                downloadUrl={getFileDownloadUrl(file.id)}
                              />
                            ))}
                          </div>
                        )}
                        {(message as any).embeds && (message as any).embeds.length > 0 && (
                          <div className="space-y-2">
                            {(message as any).embeds.map((embed: any, idx: number) => (
                              <Embed key={idx} embed={embed} />
                            ))}
                          </div>
                        )}
                        <MessageReactions
                          reactions={(message as any).reactions || []}
                          onAdd={(emoji) => handleAddReaction(message.id, emoji)}
                          onRemove={(emoji) => handleRemoveReaction(message.id, emoji)}
                          onShowPicker={(e) => handleShowReactionPicker(message.id, e)}
                        />
                      </>
                    )}
                    {user?.id === message.userId && !editingId && (
                      <div className="absolute top-0 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800 border border-gray-700 rounded shadow-lg flex">
                        <button
                          onClick={() => handleEdit(message.id, message.content)}
                          className="px-2 py-1 text-xs text-gray-300 hover:text-white hover:bg-gray-700"
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDelete(message.id)}
                          className="px-2 py-1 text-xs text-gray-300 hover:text-red-400 hover:bg-gray-700"
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
      {reactionPicker && (
        <ReactionPicker
          position={reactionPicker.position}
          onSelect={(emoji) => {
            handleAddReaction(reactionPicker.messageId, emoji);
            setReactionPicker(null);
          }}
          onClose={() => setReactionPicker(null)}
        />
      )}
      {messageContextMenu && (
        <ContextMenu
          x={messageContextMenu.x}
          y={messageContextMenu.y}
          onClose={() => setMessageContextMenu(null)}
          items={[
            {
              label: 'Copy Message',
              icon: '📋',
              onClick: () => copyMessage(messageContextMenu.content),
            },
            ...(messageContextMenu.isOwn
              ? [
                  {
                    label: 'Edit Message',
                    icon: '✏️',
                    onClick: () => {
                      setEditingId(messageContextMenu.messageId);
                      setEditContent(messageContextMenu.content);
                    },
                  },
                ]
              : []),
            {
              label: 'Copy Message ID',
              icon: '🆔',
              onClick: () => copyMessageId(messageContextMenu.messageId),
            },
            { separator: true } as any,
            ...(messageContextMenu.isOwn
              ? [
                  {
                    label: 'Delete Message',
                    icon: '🗑️',
                    danger: true,
                    onClick: () => handleDelete(messageContextMenu.messageId),
                  },
                ]
              : []),
          ]}
        />
      )}
      {userContextMenu && (
        <ContextMenu
          x={userContextMenu.x}
          y={userContextMenu.y}
          onClose={() => setUserContextMenu(null)}
          items={[
            {
              label: 'Profile',
              icon: '👤',
              onClick: () => setUserContextMenu(null),
            },
            {
              label: 'Send Message',
              icon: '💬',
              onClick: () => setUserContextMenu(null),
            },
            { separator: true } as any,
            {
              label: 'Mention',
              icon: '@',
              onClick: () => setUserContextMenu(null),
            },
            { separator: true } as any,
            {
              label: 'Copy User ID',
              icon: '🆔',
              onClick: () => copyUserId(userContextMenu.userId),
            },
            ...(!userContextMenu.isOwn
              ? [
                  { separator: true } as any,
                  {
                    label: 'Kick User',
                    icon: '👢',
                    danger: true,
                    onClick: () => setUserContextMenu(null),
                  },
                  {
                    label: 'Ban User',
                    icon: '🔨',
                    danger: true,
                    onClick: () => setUserContextMenu(null),
                  },
                ]
              : []),
          ]}
        />
      )}
    </>
  );
}
