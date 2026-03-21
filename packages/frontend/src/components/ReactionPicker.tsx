import { useState, useRef, useEffect } from 'react';

interface ReactionPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
  position: { x: number; y: number };
}

const COMMON_EMOJIS = [
  '👍', '👎', '❤️', '😂', '😮', '😢', '😡', '🎉',
  '🔥', '✨', '💯', '👀', '🙏', '💪', '✅', '❌',
  '⭐', '💡', '🚀', '🎯', '💬', '📌', '⚡', '🌟',
];

export function ReactionPicker({ onSelect, onClose, position }: ReactionPickerProps) {
  const [search, setSearch] = useState('');
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  const filteredEmojis = search
    ? COMMON_EMOJIS.filter((emoji) => emoji.includes(search))
    : COMMON_EMOJIS;

  return (
    <div
      ref={pickerRef}
      className="fixed z-50 bg-background-secondary border border-border-primary rounded-lg shadow-xl p-3"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: 'translateY(-100%)',
      }}
    >
      <div className="grid grid-cols-8 gap-1 max-w-xs">
        {filteredEmojis.map((emoji) => (
          <button
            key={emoji}
            onClick={() => {
              onSelect(emoji);
              onClose();
            }}
            className="w-8 h-8 flex items-center justify-center text-xl hover:bg-background-hover rounded transition-colors"
            title={emoji}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
