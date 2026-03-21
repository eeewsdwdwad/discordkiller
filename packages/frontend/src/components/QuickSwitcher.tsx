import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Command, Hash, Server, Users, Zap } from 'lucide-react';
import { useQuickSwitcher, QuickSwitcherItem } from '../hooks/useQuickSwitcher';

export const QuickSwitcher = () => {
  const { isOpen, query, setQuery, selectedIndex, filteredItems, groupedItems, close } = useQuickSwitcher();
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getItemIcon = (item: QuickSwitcherItem) => {
    if (item.icon) {
      return <span className="text-xl">{item.icon}</span>;
    }

    switch (item.type) {
      case 'server':
        return <Server className="w-5 h-5" />;
      case 'channel':
        return item.title.startsWith('#') ? <Hash className="w-5 h-5" /> : <Hash className="w-5 h-5" />;
      case 'dm':
        return <Users className="w-5 h-5" />;
      case 'action':
        return <Zap className="w-5 h-5" />;
      default:
        return null;
    }
  };

  const renderGroup = (title: string, items: QuickSwitcherItem[]) => {
    if (items.length === 0) return null;

    return (
      <div className="mb-2">
        <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
          {title}
        </div>
        {items.map((item, index) => {
          const globalIndex = filteredItems.indexOf(item);
          const isSelected = globalIndex === selectedIndex;

          return (
            <button
              key={`${item.type}-${item.id}`}
              onClick={() => {
                item.action();
                close();
              }}
              className={`w-full px-3 py-2 flex items-center gap-3 transition-colors ${
                isSelected
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              <div className={`flex-shrink-0 ${isSelected ? 'text-white' : 'text-gray-400'}`}>
                {getItemIcon(item)}
              </div>
              <div className="flex-1 text-left overflow-hidden">
                <div className="font-medium truncate">{item.title}</div>
                {item.subtitle && (
                  <div className={`text-xs truncate ${isSelected ? 'text-blue-100' : 'text-gray-500'}`}>
                    {item.subtitle}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  const modalContent = (
    <div className="fixed inset-0 z-[1300] flex items-start justify-center pt-[15vh] p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 animate-[fade-in_150ms_ease-out]"
        onClick={close}
        aria-hidden="true"
      />

      {/* Quick Switcher Modal */}
      <div
        className="relative bg-gray-800 border border-gray-700 rounded-lg shadow-2xl w-full max-w-2xl max-h-[60vh] overflow-hidden animate-[modal-enter_200ms_ease-out]"
        role="dialog"
        aria-modal="true"
        aria-label="Quick Switcher"
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-700">
          <Command className="w-5 h-5 text-gray-400 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search servers, channels, or actions..."
            className="flex-1 bg-transparent text-white placeholder-gray-400 outline-none"
          />
          <kbd className="px-2 py-1 text-xs font-semibold text-gray-400 bg-gray-700 border border-gray-600 rounded">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="overflow-y-auto max-h-[calc(60vh-60px)]">
          {filteredItems.length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-400">
              No results found
            </div>
          ) : (
            <div className="py-2">
              {!query && filteredItems.length > 0 && (
                <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Recent
                </div>
              )}
              {query ? (
                <>
                  {renderGroup('Servers', groupedItems.server)}
                  {renderGroup('Channels', groupedItems.channel)}
                  {renderGroup('Direct Messages', groupedItems.dm)}
                  {renderGroup('Actions', groupedItems.action)}
                </>
              ) : (
                <div>
                  {filteredItems.map((item, index) => {
                    const isSelected = index === selectedIndex;

                    return (
                      <button
                        key={`${item.type}-${item.id}`}
                        onClick={() => {
                          item.action();
                          close();
                        }}
                        className={`w-full px-3 py-2 flex items-center gap-3 transition-colors ${
                          isSelected
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-300 hover:bg-gray-700'
                        }`}
                      >
                        <div className={`flex-shrink-0 ${isSelected ? 'text-white' : 'text-gray-400'}`}>
                          {getItemIcon(item)}
                        </div>
                        <div className="flex-1 text-left overflow-hidden">
                          <div className="font-medium truncate">{item.title}</div>
                          {item.subtitle && (
                            <div className={`text-xs truncate ${isSelected ? 'text-blue-100' : 'text-gray-500'}`}>
                              {item.subtitle}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-gray-700 flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-gray-700 border border-gray-600 rounded">↑</kbd>
              <kbd className="px-1.5 py-0.5 bg-gray-700 border border-gray-600 rounded">↓</kbd>
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-gray-700 border border-gray-600 rounded">Enter</kbd>
              Select
            </span>
          </div>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-gray-700 border border-gray-600 rounded">Ctrl</kbd>
            <kbd className="px-1.5 py-0.5 bg-gray-700 border border-gray-600 rounded">K</kbd>
            to open
          </span>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
