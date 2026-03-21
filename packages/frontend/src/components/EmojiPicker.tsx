import React, { useState, useEffect, useRef } from 'react';
import { Smile } from 'lucide-react';

interface Emoji {
  id: string;
  name: string;
  imageUrl: string;
  animated: boolean;
}

interface EmojiPickerProps {
  serverId?: string;
  onSelect: (emoji: string) => void;
}

export const EmojiPicker: React.FC<EmojiPickerProps> = ({ serverId, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [serverEmojis, setServerEmojis] = useState<Emoji[]>([]);
  const [globalEmojis, setGlobalEmojis] = useState<Emoji[]>([]);
  const [loading, setLoading] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      fetchEmojis();
    }
  }, [isOpen, serverId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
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

  const fetchEmojis = async () => {
    setLoading(true);
    try {
      if (serverId) {
        const response = await fetch(`/api/servers/${serverId}/emojis`, {
          credentials: 'include',
        });
        if (response.ok) {
          const data = await response.json();
          setServerEmojis(data);
        }
      }

      const globalResponse = await fetch('/api/users/emojis', {
        credentials: 'include',
      });
      if (globalResponse.ok) {
        const data = await globalResponse.json();
        setGlobalEmojis(data);
      }
    } catch (error) {
      console.error('Failed to fetch emojis:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEmojiClick = (emoji: Emoji) => {
    onSelect(`:${emoji.name}:`);
    setIsOpen(false);
  };

  const defaultEmojis = ['😀', '😂', '😍', '🥰', '😎', '🤔', '👍', '👎', '❤️', '🔥', '✨', '🎉'];

  return (
    <div className="relative" ref={pickerRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
        title="Add emoji"
      >
        <Smile className="w-5 h-5 text-gray-400" />
      </button>

      {isOpen && (
        <div className="absolute bottom-full right-0 mb-2 w-80 bg-gray-800 rounded-lg shadow-xl border border-gray-700 z-50">
          <div className="p-4 max-h-96 overflow-y-auto">
            {loading ? (
              <div className="text-center text-gray-400 py-8">Loading emojis...</div>
            ) : (
              <>
                {serverEmojis.length > 0 && (
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-gray-300 mb-2">Server Emojis</h3>
                    <div className="grid grid-cols-8 gap-2">
                      {serverEmojis.map((emoji) => (
                        <button
                          key={emoji.id}
                          onClick={() => handleEmojiClick(emoji)}
                          className="w-8 h-8 hover:bg-gray-700 rounded flex items-center justify-center transition-colors"
                          title={`:${emoji.name}:`}
                        >
                          <img src={emoji.imageUrl} alt={emoji.name} className="w-6 h-6" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {globalEmojis.length > 0 && (
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-gray-300 mb-2">Your Emojis</h3>
                    <div className="grid grid-cols-8 gap-2">
                      {globalEmojis.map((emoji) => (
                        <button
                          key={emoji.id}
                          onClick={() => handleEmojiClick(emoji)}
                          className="w-8 h-8 hover:bg-gray-700 rounded flex items-center justify-center transition-colors"
                          title={`:${emoji.name}:`}
                        >
                          <img src={emoji.imageUrl} alt={emoji.name} className="w-6 h-6" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="text-sm font-semibold text-gray-300 mb-2">Default Emojis</h3>
                  <div className="grid grid-cols-8 gap-2">
                    {defaultEmojis.map((emoji, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          onSelect(emoji);
                          setIsOpen(false);
                        }}
                        className="w-8 h-8 hover:bg-gray-700 rounded flex items-center justify-center text-xl transition-colors"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
