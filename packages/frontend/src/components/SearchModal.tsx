import { useState, useEffect } from 'react';
import { X, Clock, ExternalLink, FileText } from 'lucide-react';
import Modal from './Modal';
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
        <mark key={i} className="bg-warning-500 text-background-primary px-1 rounded">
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
          <div className="text-sm text-text-secondary">
            Found {total} results in {processingTime}ms
          </div>
        )}

        <div className="max-h-96 overflow-y-auto space-y-2">
          {results.length === 0 && query && !isLoading && (
            <div className="text-center py-8 text-text-secondary">
              No results found
            </div>
          )}

          {results.map((result) => (
            <div
              key={result.id}
              onClick={() => handleResultClick(result)}
              className="p-3 bg-background-secondary rounded-lg hover:bg-background-hover cursor-pointer transition-colors border border-border-primary"
            >
              <div className="flex items-start gap-3">
                <img
                  src={result.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${result.username}`}
                  alt={result.username}
                  className="w-8 h-8 rounded-full"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-text-primary">
                      {result.username}
                    </span>
                    <span className="text-xs text-text-muted">
                      {formatDistanceToNow(new Date(result.createdAt), {
                        addSuffix: true,
                      })}
                    </span>
                    {result.editedAt && (
                      <span className="text-xs text-text-muted">(edited)</span>
                    )}
                  </div>
                  <div className="text-sm text-text-secondary break-words">
                    {highlightText(result.content, query)}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    {result.hasLink && (
                      <span className="inline-flex items-center gap-1 text-xs text-info-400">
                        <ExternalLink className="w-3 h-3" />
                        Link
                      </span>
                    )}
                    {result.hasFile && (
                      <span className="inline-flex items-center gap-1 text-xs text-success-400">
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
