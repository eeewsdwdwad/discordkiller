import { Pin, PinOff, Edit, Trash2, MoreVertical } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface MessageActionsProps {
  messageId: string;
  isOwnMessage: boolean;
  isPinned: boolean;
  canManagePins: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onPin?: () => void;
  onUnpin?: () => void;
}

export default function MessageActions({
  messageId,
  isOwnMessage,
  isPinned,
  canManagePins,
  onEdit,
  onDelete,
  onPin,
  onUnpin,
}: MessageActionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleAction = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-gray-400 hover:text-white transition-colors p-1 rounded hover:bg-gray-700"
        title="Message actions"
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1 w-48 bg-gray-800 rounded-lg shadow-lg border border-gray-700 py-1 z-10">
          {canManagePins && (
            <>
              {isPinned ? (
                <button
                  onClick={() => handleAction(onUnpin!)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors"
                >
                  <PinOff className="w-4 h-4" />
                  Unpin Message
                </button>
              ) : (
                <button
                  onClick={() => handleAction(onPin!)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors"
                >
                  <Pin className="w-4 h-4" />
                  Pin Message
                </button>
              )}
            </>
          )}

          {isOwnMessage && (
            <>
              <button
                onClick={() => handleAction(onEdit!)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors"
              >
                <Edit className="w-4 h-4" />
                Edit Message
              </button>
              <button
                onClick={() => handleAction(onDelete!)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-gray-700 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete Message
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
