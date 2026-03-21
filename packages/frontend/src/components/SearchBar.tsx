import { useState, useEffect, useRef } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { Input } from './Input';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  isLoading?: boolean;
  placeholder?: string;
  showFilters?: boolean;
}

export const SearchBar = ({
  value,
  onChange,
  onSearch,
  isLoading = false,
  placeholder = 'Search messages...',
  showFilters = true,
}: SearchBarProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      onSearch();
    }
  };

  const handleClear = () => {
    onChange('');
    inputRef.current?.focus();
  };

  return (
    <div className="w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {isLoading ? (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 animate-spin" />
        ) : value ? (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        ) : null}
      </div>

      {showFilters && (
        <div className="mt-2 text-xs text-gray-400">
          <span className="font-semibold">Filters:</span>{' '}
          <code className="bg-gray-700 px-1 rounded">from:username</code>{' '}
          <code className="bg-gray-700 px-1 rounded">in:channel</code>{' '}
          <code className="bg-gray-700 px-1 rounded">has:link</code>{' '}
          <code className="bg-gray-700 px-1 rounded">has:file</code>{' '}
          <code className="bg-gray-700 px-1 rounded">before:2024-01-01</code>{' '}
          <code className="bg-gray-700 px-1 rounded">after:2024-01-01</code>
        </div>
      )}
    </div>
  );
};
