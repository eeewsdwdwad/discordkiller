import { useState, useEffect, useRef } from 'react';
import { BotCommand, CommandOption, CommandOptionType } from '@nexus/shared';

interface SlashCommandPickerProps {
  commands: BotCommand[];
  query: string;
  onSelect: (command: BotCommand) => void;
  onClose: () => void;
  position: { top: number; left: number };
}

export function SlashCommandPicker({
  commands,
  query,
  onSelect,
  onClose,
  position,
}: SlashCommandPickerProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const pickerRef = useRef<HTMLDivElement>(null);

  // Filter commands based on query
  const filteredCommands = commands.filter((cmd) =>
    cmd.name.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < filteredCommands.length - 1 ? prev + 1 : prev
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          onSelect(filteredCommands[selectedIndex]);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredCommands, selectedIndex, onSelect, onClose]);

  if (filteredCommands.length === 0) {
    return null;
  }

  return (
    <div
      ref={pickerRef}
      className="absolute z-50 w-96 bg-gray-800 border border-gray-700 rounded-lg shadow-xl overflow-hidden"
      style={{ bottom: position.top, left: position.left }}
    >
      <div className="max-h-80 overflow-y-auto">
        {filteredCommands.map((command, index) => (
          <button
            key={command.id}
            onClick={() => onSelect(command)}
            className={`w-full px-4 py-3 text-left hover:bg-gray-700 transition-colors ${
              index === selectedIndex ? 'bg-gray-700' : ''
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-indigo-400 font-medium">/{command.name}</span>
                  {(command as any).botName && (
                    <span className="text-xs text-gray-500">
                      by {(command as any).botName}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-400 mt-1">{command.description}</p>
                {command.options && command.options.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {command.options.map((opt) => (
                      <span
                        key={opt.name}
                        className={`text-xs px-2 py-1 rounded ${
                          opt.required
                            ? 'bg-red-900/30 text-red-400'
                            : 'bg-gray-700 text-gray-400'
                        }`}
                      >
                        {opt.name}
                        {opt.required && '*'}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
      <div className="px-4 py-2 bg-gray-900 border-t border-gray-700 text-xs text-gray-500">
        Use ↑↓ to navigate, Enter to select, Esc to cancel
      </div>
    </div>
  );
}
