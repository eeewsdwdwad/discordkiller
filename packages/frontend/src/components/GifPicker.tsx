import { useState, useEffect, useRef, useCallback } from 'react';
import { tenorAPI } from '../lib/api/tenor';
import { TenorGif } from '../types/tenor';
import { Search, X, Loader2, AlertCircle } from 'lucide-react';

interface GifPickerProps {
  onSelect: (gifUrl: string) => void;
  onClose: () => void;
}

const POPULAR_CATEGORIES = [
  { name: 'Reactions', icon: '😂' },
  { name: 'Animals', icon: '🐶' },
  { name: 'Sports', icon: '⚽' },
  { name: 'Excited', icon: '🎉' },
  { name: 'Love', icon: '❤️' },
  { name: 'Dance', icon: '💃' },
  { name: 'Sad', icon: '😢' },
  { name: 'Thumbs Up', icon: '👍' },
];

export function GifPicker({ onSelect, onClose }: GifPickerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [gifs, setGifs] = useState<TenorGif[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextPos, setNextPos] = useState<string | undefined>();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchTimeoutRef = useRef<NodeJS.Timeout>();
  const gridRef = useRef<HTMLDivElement>(null);

  // Check if API is configured
  const isConfigured = tenorAPI.isConfigured();

  // Load trending GIFs on mount
  useEffect(() => {
    if (isConfigured) {
      loadFeatured();
    }
  }, [isConfigured]);

  // Debounced search
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (searchQuery.trim()) {
      searchTimeoutRef.current = setTimeout(() => {
        performSearch(searchQuery);
      }, 300);
    } else {
      loadFeatured();
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const loadFeatured = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await tenorAPI.featured(20);
      setGifs(response.results);
      setNextPos(response.next);
    } catch (err: any) {
      setError(err.message || 'Failed to load GIFs');
    } finally {
      setLoading(false);
    }
  };

  const performSearch = async (query: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await tenorAPI.search(query, 20);
      setGifs(response.results);
      setNextPos(response.next);
      setSelectedIndex(0);
    } catch (err: any) {
      setError(err.message || 'Failed to search GIFs');
    } finally {
      setLoading(false);
    }
  };

  const loadMore = async () => {
    if (!nextPos || loading) return;

    try {
      setLoading(true);
      const response = searchQuery.trim()
        ? await tenorAPI.search(searchQuery, 20, nextPos)
        : await tenorAPI.featured(20, nextPos);
      setGifs((prev) => [...prev, ...response.results]);
      setNextPos(response.next);
    } catch (err: any) {
      setError(err.message || 'Failed to load more GIFs');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (category: string) => {
    setSearchQuery(category);
  };

  const handleGifSelect = (gif: TenorGif) => {
    const gifUrl = gif.media_formats.gif.url;
    onSelect(gifUrl);
  };

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (gifs.length === 0) return;

      const columns = window.innerWidth < 640 ? 2 : 3;
      const rows = Math.ceil(gifs.length / columns);

      switch (e.key) {
        case 'ArrowRight':
          e.preventDefault();
          setSelectedIndex((prev) => Math.min(prev + 1, gifs.length - 1));
          break;
        case 'ArrowLeft':
          e.preventDefault();
          setSelectedIndex((prev) => Math.max(prev - 1, 0));
          break;
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((prev) => Math.min(prev + columns, gifs.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((prev) => Math.max(prev - columns, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (gifs[selectedIndex]) {
            handleGifSelect(gifs[selectedIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    },
    [gifs, selectedIndex, onClose]
  );

  if (!isConfigured) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">GIF Picker</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-start gap-3 text-yellow-500 bg-yellow-500 bg-opacity-10 p-4 rounded">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium mb-1">Tenor API Key Required</p>
              <p className="text-sm text-gray-300">
                To use the GIF picker, you need to configure a Tenor API key. Get your free API key at{' '}
                <a
                  href="https://tenor.com/developer/keyregistration"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:text-indigo-300 underline"
                >
                  tenor.com/developer/keyregistration
                </a>
              </p>
              <p className="text-sm text-gray-400 mt-2">
                Add it to your .env file as: <code className="bg-gray-900 px-1 py-0.5 rounded">VITE_TENOR_API_KEY</code>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-gray-800 rounded-lg w-full max-w-3xl max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        role="dialog"
        aria-label="GIF Picker"
        tabIndex={-1}
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-semibold text-white">Choose a GIF</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
              aria-label="Close GIF picker"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for GIFs..."
              className="w-full pl-10 pr-4 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              autoFocus
              aria-label="Search GIFs"
            />
          </div>

          {/* Categories */}
          <div className="flex flex-wrap gap-2 mt-3">
            {POPULAR_CATEGORIES.map((category) => (
              <button
                key={category.name}
                onClick={() => handleCategoryClick(category.name)}
                className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-full transition-colors flex items-center gap-1"
                aria-label={`Search ${category.name}`}
              >
                <span>{category.icon}</span>
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* GIF Grid */}
        <div className="flex-1 overflow-y-auto p-4" ref={gridRef}>
          {error && (
            <div className="flex items-center justify-center gap-2 text-red-500 py-8">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}

          {loading && gifs.length === 0 && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            </div>
          )}

          {!loading && !error && gifs.length === 0 && (
            <div className="text-center text-gray-400 py-12">
              No GIFs found. Try a different search term.
            </div>
          )}

          {gifs.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {gifs.map((gif, index) => (
                <button
                  key={gif.id}
                  onClick={() => handleGifSelect(gif)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`relative aspect-square rounded overflow-hidden bg-gray-700 hover:ring-2 hover:ring-indigo-500 transition-all group ${
                    selectedIndex === index ? 'ring-2 ring-indigo-500' : ''
                  }`}
                  aria-label={gif.content_description || gif.title}
                >
                  <img
                    src={gif.media_formats.tinygif.url}
                    alt={gif.content_description || gif.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Load More */}
          {nextPos && !loading && (
            <div className="flex justify-center mt-4">
              <button
                onClick={loadMore}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
              >
                Load More
              </button>
            </div>
          )}

          {loading && gifs.length > 0 && (
            <div className="flex justify-center py-4">
              <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-gray-700 text-center">
          <p className="text-xs text-gray-400">
            Powered by{' '}
            <a
              href="https://tenor.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-400 hover:text-indigo-300"
            >
              Tenor
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
