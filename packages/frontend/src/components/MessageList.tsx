import { useEffect, useRef, useState } from 'react';
import { useMessageStore } from '../stores/messageStore';
import { useAuthStore } from '../stores/authStore';
import { useToastStore } from '../stores/toastStore';
import { UserAvatar } from './UserAvatar';
import { ContextMenu } from './ContextMenu';
import { FilePreview } from './FilePreview';
import { MessageReactions } from './MessageReactions';
import { ReactionPicker } from './ReactionPicker';
import { Embed } from './Embed';
import { DeleteMessageModal } from './DeleteMessageModal';
import { MessageListSkeleton } from './SkeletonLoader';
import { getFileDownloadUrl } from '../lib/files-api';
import { useUserProfileModalStore } from '../stores/userProfileModalStore';

interface MessageListProps {
  channelId: string;
}

export function MessageList({ channelId }: MessageListProps) {
  const { messages, fetchMessages, isLoading, addReaction, removeReaction } = useMessageStore();
  const { user } = useAuthStore();
  const { openProfile } = useUserProfileModalStore();
  const { addToast } = useToastStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const editTextareaRef = useRef<HTMLTextAreaElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{
    messageId: string;
    content: string;
  } | null>(null);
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

  useEffect(() => {
    if (editingId && editTextareaRef.current) {
      const textarea = editTextareaRef.current;
      textarea.focus();
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);

      // Auto-resize textarea
      textarea.style.height = 'auto';
      textarea.style.height = textarea.scrollHeight + 'px';
    }
  }, [editingId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Up arrow to edit last own message
      if (e.key === 'ArrowUp' && !editingId && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        const ownMessages = channelMessages.filter(m => m.userId === user?.id);
        if (ownMessages.length > 0) {
          const lastMessage = ownMessages[ownMessages.length - 1];
          handleEdit(lastMessage.id, lastMessage.content);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [channelMessages, user?.id, editingId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleEdit = (messageId: string, content: string) => {
    setEditingId(messageId);
    setEditContent(content);
  };

  const handleSaveEdit = async (messageId: string) => {
    if (isSaving || !editContent.trim()) return;

    const trimmedContent = editContent.trim();
    const originalMessage = channelMessages.find(m => m.id === messageId);

    if (!originalMessage || trimmedContent === originalMessage.content) {
      setEditingId(null);
      setEditContent('');
      return;
    }

    setIsSaving(true);

    // Optimistic update
    const optimisticMessage = {
      ...originalMessage,
      content: trimmedContent,
      editedAt: new Date(),
    };
    useMessageStore.getState().updateMessageInStore(optimisticMessage);

    try {
      await useMessageStore.getState().updateMessage(messageId, trimmedContent);
      setEditingId(null);
      setEditContent('');
    } catch (error) {
      // Revert optimistic update
      useMessageStore.getState().updateMessageInStore(originalMessage);
      console.error('Failed to update message:', error);
      addToast('Failed to update message. Please try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent('');
    setIsSaving(false);
  };

  const handleDelete = async (messageId: string) => {
    const message = channelMessages.find(m => m.id === messageId);
    if (!message) return;

    setDeleteModal({
      messageId,
      content: message.content,
    });
  };

  const confirmDelete = async () => {
    if (!deleteModal) return;

    const { messageId } = deleteModal;
    const originalMessage = channelMessages.find(m => m.id === messageId);

    if (!originalMessage) return;

    // Optimistic delete
    useMessageStore.getState().removeMessage(messageId, channelId);
    setDeleteModal(null);

    try {
      await useMessageStore.getState().deleteMessage(messageId);
    } catch (error) {
      // Revert optimistic delete
      useMessageStore.getState().addMessage(originalMessage);
      console.error('Failed to delete message:', error);
      addToast('Failed to delete message. Please try again.', 'error');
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
    return <MessageListSkeleton />;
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
                    onClick={() => openProfile(message.userId)}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span
                        className="font-semibold text-white hover:underline cursor-pointer"
                        onClick={() => openProfile(message.userId)}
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
                      <div className="mt-1 animate-[fade-in_150ms_ease-out]">
                        <textarea
                          ref={editTextareaRef}
                          value={editContent}
                          onChange={(e) => {
                            setEditContent(e.target.value);
                            // Auto-resize
                            e.target.style.height = 'auto';
                            e.target.style.height = e.target.scrollHeight + 'px';
                          }}
                          className="w-full px-3 py-2 bg-gray-700 border border-indigo-500 rounded text-white resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleSaveEdit(message.id);
                            }
                            if (e.key === 'Escape') {
                              handleCancelEdit();
                            }
                          }}
                          rows={1}
                          disabled={isSaving}
                        />
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-gray-400">
                            escape to <span className="text-indigo-400">cancel</span> • enter to <span className="text-indigo-400">save</span>
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={handleCancelEdit}
                              disabled={isSaving}
                              className="px-3 py-1 text-sm text-gray-300 hover:text-white hover:underline transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSaveEdit(message.id)}
                              disabled={isSaving || !editContent.trim()}
                              className="px-4 py-1 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                            >
                              {isSaving ? 'Saving...' : 'Save'}
                            </button>
                          </div>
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
                    {user?.id === message.userId && editingId !== message.id && (
                      <div className="absolute top-0 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800 border border-gray-700 rounded shadow-lg flex">
                        <button
                          onClick={() => handleEdit(message.id, message.content)}
                          className="px-2 py-1 text-xs text-gray-300 hover:text-white hover:bg-gray-700 rounded-l transition-colors"
                          title="Edit message"
                          aria-label="Edit message"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDelete(message.id)}
                          className="px-2 py-1 text-xs text-gray-300 hover:text-red-400 hover:bg-gray-700 rounded-r transition-colors"
                          title="Delete message"
                          aria-label="Delete message"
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
                      <div className="animate-[fade-in_150ms_ease-out]">
                        <textarea
                          ref={editTextareaRef}
                          value={editContent}
                          onChange={(e) => {
                            setEditContent(e.target.value);
                            // Auto-resize
                            e.target.style.height = 'auto';
                            e.target.style.height = e.target.scrollHeight + 'px';
                          }}
                          className="w-full px-3 py-2 bg-gray-700 border border-indigo-500 rounded text-white resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleSaveEdit(message.id);
                            }
                            if (e.key === 'Escape') {
                              handleCancelEdit();
                            }
                          }}
                          rows={1}
                          disabled={isSaving}
                        />
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-gray-400">
                            escape to <span className="text-indigo-400">cancel</span> • enter to <span className="text-indigo-400">save</span>
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={handleCancelEdit}
                              disabled={isSaving}
                              className="px-3 py-1 text-sm text-gray-300 hover:text-white hover:underline transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSaveEdit(message.id)}
                              disabled={isSaving || !editContent.trim()}
                              className="px-4 py-1 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                            >
                              {isSaving ? 'Saving...' : 'Save'}
                            </button>
                          </div>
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
                    {user?.id === message.userId && editingId !== message.id && (
                      <div className="absolute top-0 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800 border border-gray-700 rounded shadow-lg flex">
                        <button
                          onClick={() => handleEdit(message.id, message.content)}
                          className="px-2 py-1 text-xs text-gray-300 hover:text-white hover:bg-gray-700 rounded-l transition-colors"
                          title="Edit message"
                          aria-label="Edit message"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDelete(message.id)}
                          className="px-2 py-1 text-xs text-gray-300 hover:text-red-400 hover:bg-gray-700 rounded-r transition-colors"
                          title="Delete message"
                          aria-label="Delete message"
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
      {deleteModal && (
        <DeleteMessageModal
          isOpen={true}
          messageContent={deleteModal.content}
          onClose={() => setDeleteModal(null)}
          onConfirm={confirmDelete}
        />
      )}
    </>
  );
}
