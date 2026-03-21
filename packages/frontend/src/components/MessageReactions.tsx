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
                ? 'bg-primary-600/20 border-primary-500 text-primary-300'
                : 'bg-background-tertiary/50 border-border-primary text-text-secondary hover:bg-background-hover hover:border-border-secondary'
            }`}
          >
            <span>{reaction.emoji}</span>
            <span className="text-xs">{reaction.count}</span>
          </button>
          {hoveredEmoji === reaction.emoji && reaction.users.length > 0 && (
            <div className="absolute bottom-full left-0 mb-2 z-10 bg-background-tertiary border border-border-primary rounded px-2 py-1 text-xs text-text-secondary whitespace-nowrap shadow-lg">
              {reaction.users.map((user) => user.username).join(', ')}
            </div>
          )}
        </div>
      ))}
      <button
        onClick={(e) => onShowPicker(e)}
        className="flex items-center justify-center w-7 h-7 rounded border border-border-primary text-text-muted hover:bg-background-hover hover:border-border-secondary hover:text-text-secondary transition-colors"
        title="Add reaction"
      >
        <span className="text-sm">➕</span>
      </button>
    </div>
  );
}
