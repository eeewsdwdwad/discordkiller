import { useState, useEffect } from 'react';
import { X, Clock, ExternalLink, FileText } from 'lucide-react';
import { Modal } from './Modal';
import { SearchBar } from './SearchBar';
import { searchApi, SearchResult } from '../lib/api/search';
import { useAuthStore } from '../stores/authStore';
import { formatDistanceToNow } from 'date-fns';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  serverId?: string;
  channelId?: string;
  onResultClick?: (result: SearchResult) => void;
}

export const SearchModal = ({
  isOpen,
  onClose,
  serverId,
  channelId,
  onResultClick,
}: SearchModalProps) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [processingTime, setProcessingTime] = useState(0);
  const { user } = useAuthStore();

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setResults([]);
      setTotal(0);
    }
  }, [isOpen]);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    try {
      const response = await searchApi.searchMessages(
        query,
        serverId,
        channelId
      );
      setResults(response.hits);
      setTotal(response.total);
      setProcessingTime(response.processingTimeMs);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const highlightText = (text: string, query: string) => {
    const cleanQuery = query
      .replace(/from:\S+/g, '')
      .replace(/in:\S+/g, '')
      .replace(/has:(link|file)/g, '')
      .replace(/before:\S+/g, '')
      .replace(/after:\S+/g, '')
      .trim();

    if (!cleanQuery) return text;

    const parts = text.split(new RegExp(`(${cleanQuery})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === cleanQuery.toLowerCase() ? (
        <mark key={i} className="bg-yellow-500 text-black">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  const handleResultClick = (result: SearchResult) => {
    if (onResultClick) {
      onResultClick(result);
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Search Messages">
      <div className="space-y-4">
        <SearchBar
          value={query}
          onChange={setQuery}
          onSearch={handleSearch}
          isLoading={isLoading}
          placeholder="Search messages..."
          showFilters={true}
        />

        {results.length > 0 && (
          <div className="text-sm text-gray-400">
            Found {total} results in {processingTime}ms
          </div>
        )}

        <div className="max-h-96 overflow-y-auto space-y-2">
          {results.length === 0 && query && !isLoading && (
            <div className="text-center py-8 text-gray-400">
              No results found
            </div>
          )}

          {results.map((result) => (
            <div
              key={result.id}
              onClick={() => handleResultClick(result)}
              className="p-3 bg-gray-700 rounded-lg hover:bg-gray-600 cursor-pointer transition-colors"
            >
              <div className="flex items-start gap-3">
                <img
                  src={result.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${result.username}`}
                  alt={result.username}
                  className="w-8 h-8 rounded-full"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-white">
                      {result.username}
                    </span>
                    <span className="text-xs text-gray-400">
                      {formatDistanceToNow(new Date(result.createdAt), {
                        addSuffix: true,
                      })}
                    </span>
                    {result.editedAt && (
                      <span className="text-xs text-gray-500">(edited)</span>
                    )}
                  </div>
                  <div className="text-sm text-gray-300 break-words">
                    {highlightText(result.content, query)}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    {result.hasLink && (
                      <span className="inline-flex items-center gap-1 text-xs text-blue-400">
                        <ExternalLink className="w-3 h-3" />
                        Link
                      </span>
                    )}
                    {result.hasFile && (
                      <span className="inline-flex items-center gap-1 text-xs text-green-400">
                        <FileText className="w-3 h-3" />
                        File
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
};
