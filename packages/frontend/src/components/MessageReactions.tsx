import { useState } from 'react';

interface Reaction {
  emoji: string;
  count: number;
  users: Array<{ id: string; username: string; avatar?: string }>;
  hasReacted: boolean;
}

interface MessageReactionsProps {
  reactions: Reaction[];
  onAdd: (emoji: string) => void;
  onRemove: (emoji: string) => void;
  onShowPicker: (e: React.MouseEvent) => void;
}

export function MessageReactions({
  reactions,
  onAdd,
  onRemove,
  onShowPicker,
}: MessageReactionsProps) {
  const [hoveredEmoji, setHoveredEmoji] = useState<string | null>(null);

  if (reactions.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {reactions.map((reaction) => (
        <div key={reaction.emoji} className="relative">
          <button
            onClick={() => {
              if (reaction.hasReacted) {
                onRemove(reaction.emoji);
              } else {
                onAdd(reaction.emoji);
              }
            }}
            onMouseEnter={() => setHoveredEmoji(reaction.emoji)}
            onMouseLeave={() => setHoveredEmoji(null)}
            className={`flex items-center gap-1 px-2 py-0.5 rounded border text-sm transition-colors ${
              reaction.hasReacted
                ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                : 'bg-gray-800/50 border-gray-700 text-gray-300 hover:bg-gray-700 hover:border-gray-600'
            }`}
          >
            <span>{reaction.emoji}</span>
            <span className="text-xs">{reaction.count}</span>
          </button>
          {hoveredEmoji === reaction.emoji && reaction.users.length > 0 && (
            <div className="absolute bottom-full left-0 mb-2 z-10 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs text-gray-300 whitespace-nowrap shadow-lg">
              {reaction.users.map((user) => user.username).join(', ')}
            </div>
          )}
        </div>
      ))}
      <button
        onClick={(e) => onShowPicker(e)}
        className="flex items-center justify-center w-7 h-7 rounded border border-gray-700 text-gray-400 hover:bg-gray-700 hover:border-gray-600 hover:text-gray-300 transition-colors"
        title="Add reaction"
      >
        <span className="text-sm">➕</span>
      </button>
    </div>
  );
}
