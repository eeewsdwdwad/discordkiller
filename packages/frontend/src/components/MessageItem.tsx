import React, { useState } from 'react';
import { MoreVertical, Edit2, Trash2, Forward } from 'lucide-react';
import { ThreadButton } from './ThreadButton';
import { CreateThreadModal } from './CreateThreadModal';
import { ForwardModal } from './ForwardModal';
import { EncryptionBadge } from './EncryptionBadge';
import { VideoEmbed } from './VideoEmbed';
import { MarkdownRenderer } from './MarkdownRenderer';
import { FilePreview } from './FilePreview';
import { getFileDownloadUrl } from '../lib/files-api';
import { useUserProfileModalStore } from '../stores/userProfileModalStore';

interface MessageItemProps {
  message: {
    id: string;
    content: string;
    createdAt: string;
    editedAt: string | null;
    encrypted?: boolean;
    embeds?: any;
    files?: Array<{
      id: string;
      filename: string;
      originalName: string;
      mimetype: string;
      size: number;
      isImage: boolean;
    }>;
    user: {
      id: string;
      username: string;
      avatar: string | null;
      status: string;
    };
  };
  channelId: string;
  currentUserId: string;
  onEdit?: (messageId: string) => void;
  onDelete?: (messageId: string) => void;
  onThreadOpen?: (threadId: string) => void;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  channelId,
  currentUserId,
  onEdit,
  onDelete,
  onThreadOpen,
}) => {
  const [showThreadModal, setShowThreadModal] = useState(false);
  const [showForwardModal, setShowForwardModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const { openProfile } = useUserProfileModalStore();

  const isOwnMessage = message.user.id === currentUserId;
  const isForwarded = message.embeds?.type === 'forwarded';

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' +
           date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleThreadCreated = (threadId: string) => {
    setShowThreadModal(false);
    if (onThreadOpen) {
      onThreadOpen(threadId);
    }
  };

  return (
    <>
      <div className="group flex gap-3 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
        <div
          className="flex-shrink-0 cursor-pointer"
          onClick={() => openProfile(message.user.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openProfile(message.user.id);
            }
          }}
          aria-label={`View ${message.user.username}'s profile`}
        >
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
            <span
              className="font-semibold text-gray-900 dark:text-white cursor-pointer hover:underline"
              onClick={() => openProfile(message.user.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openProfile(message.user.id);
                }
              }}
            >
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
            <EncryptionBadge encrypted={message.encrypted || false} />
          </div>

          {isForwarded && (
            <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-1">
              <Forward className="w-3 h-3" />
              <span>
                Forwarded from {message.embeds.originalAuthor?.username || 'Unknown'}
              </span>
            </div>
          )}

          <div className="mt-1 break-words">
            <MarkdownRenderer content={message.content} />
          </div>

          {/* Video Embeds */}
          {message.embeds?.videos && message.embeds.videos.length > 0 && (
            <div className="space-y-2 mt-2">
              {message.embeds.videos.map((video: any, index: number) => (
                <VideoEmbed key={`${message.id}-video-${index}`} metadata={video} />
              ))}
            </div>
          )}

          {/* File Attachments */}
          {message.files && message.files.length > 0 && (
            <div className="space-y-2 mt-2">
              {message.files.map((file) => (
                <FilePreview
                  key={file.id}
                  file={file}
                  downloadUrl={getFileDownloadUrl(file.id)}
                />
              ))}
            </div>
          )}

          {/* Message actions */}
          <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <ThreadButton
              messageId={message.id}
              onCreateThread={() => setShowThreadModal(true)}
              onOpenThread={(threadId) => onThreadOpen?.(threadId)}
            />

            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {showMenu && (
                <div className="absolute left-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 z-10 min-w-[140px]">
                  <button
                    onClick={() => {
                      setShowForwardModal(true);
                      setShowMenu(false);
                    }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Forward className="w-4 h-4" />
                    Forward
                  </button>
                  {isOwnMessage && (
                    <>
                      <button
                        onClick={() => {
                          onEdit?.(message.id);
                          setShowMenu(false);
                        }}
                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          onDelete?.(message.id);
                          setShowMenu(false);
                        }}
                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showThreadModal && (
        <CreateThreadModal
          messageId={message.id}
          channelId={channelId}
          messageContent={message.content}
          onClose={() => setShowThreadModal(false)}
          onThreadCreated={handleThreadCreated}
        />
      )}

      {showForwardModal && (
        <ForwardModal
          messageId={message.id}
          messageContent={message.content}
          onClose={() => setShowForwardModal(false)}
        />
      )}
    </>
  );
};
