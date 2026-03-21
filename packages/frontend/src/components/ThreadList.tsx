import React, { useState } from 'react';
import { MessageSquare, Archive, Trash2, Edit2 } from 'lucide-react';

interface Thread {
  id: string;
  channelId: string;
  parentMessageId: string;
  name: string | null;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    messages: number;
  };
  messages?: Array<{
    id: string;
    content: string;
    createdAt: string;
    user: {
      id: string;
      username: string;
      avatar: string | null;
    };
  }>;
}

interface ThreadListProps {
  channelId: string;
  threads: Thread[];
  onThreadClick: (threadId: string) => void;
  onArchiveThread: (threadId: string) => void;
  onDeleteThread: (threadId: string) => void;
}

export const ThreadList: React.FC<ThreadListProps> = ({
  channelId,
  threads,
  onThreadClick,
  onArchiveThread,
  onDeleteThread,
}) => {
  const [showArchived, setShowArchived] = useState(false);

  const filteredThreads = showArchived
    ? threads
    : threads.filter((t) => !t.archived);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Threads
          </h2>
          <button
            onClick={() => setShowArchived(!showArchived)}
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          >
            {showArchived ? 'Hide Archived' : 'Show Archived'}
          </button>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {filteredThreads.length} active thread{filteredThreads.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredThreads.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <MessageSquare className="w-12 h-12 text-gray-400 mb-3" />
            <p className="text-gray-600 dark:text-gray-400">
              No threads yet
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
              Create a thread from any message to start a focused conversation
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredThreads.map((thread) => (
              <div
                key={thread.id}
                className="p-4 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                onClick={() => onThreadClick(thread.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <MessageSquare className="w-4 h-4 text-gray-500 flex-shrink-0" />
                      <h3 className="font-medium text-gray-900 dark:text-white truncate">
                        {thread.name || 'Thread'}
                      </h3>
                      {thread.archived && (
                        <span className="px-2 py-0.5 text-xs bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded">
                          Archived
                        </span>
                      )}
                    </div>
                    {thread.messages && thread.messages.length > 0 && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                        {thread.messages[0].user.username}: {thread.messages[0].content}
                      </p>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-500">
                      <span>{thread._count?.messages || 0} messages</span>
                      <span>•</span>
                      <span>{formatDate(thread.updatedAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 ml-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onArchiveThread(thread.id);
                      }}
                      className="p-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
                      title={thread.archived ? 'Unarchive' : 'Archive'}
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteThread(thread.id);
                      }}
                      className="p-1.5 text-red-500 hover:text-red-700 dark:hover:text-red-400 rounded hover:bg-red-50 dark:hover:bg-red-900/20"
                      title="Delete thread"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
