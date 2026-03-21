import React from 'react';
import { MessageSquare } from 'lucide-react';

interface ThreadButtonProps {
  messageId: string;
  hasThread?: boolean;
  threadId?: string;
  replyCount?: number;
  onCreateThread: (messageId: string) => void;
  onOpenThread: (threadId: string) => void;
}

export const ThreadButton: React.FC<ThreadButtonProps> = ({
  messageId,
  hasThread,
  threadId,
  replyCount = 0,
  onCreateThread,
  onOpenThread,
}) => {
  const handleClick = () => {
    if (hasThread && threadId) {
      onOpenThread(threadId);
    } else {
      onCreateThread(messageId);
    }
  };

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-1.5 px-2 py-1 text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
      title={hasThread ? 'View thread' : 'Start thread'}
    >
      <MessageSquare className="w-4 h-4" />
      {hasThread && replyCount > 0 && (
        <span className="font-medium">{replyCount}</span>
      )}
      {!hasThread && <span>Thread</span>}
    </button>
  );
};
