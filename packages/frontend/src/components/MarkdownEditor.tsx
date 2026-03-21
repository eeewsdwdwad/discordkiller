import React, { useState, useRef } from 'react';
import { MarkdownToolbar } from './MarkdownToolbar';
import { MarkdownRenderer } from './MarkdownRenderer';
import { formatMarkdown, handleKeyboardShortcut } from '../utils/markdownUtils';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
  className?: string;
}

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder = 'Type a message...',
  maxLength = 2000,
  disabled = false,
  className = '',
}) => {
  const [showPreview, setShowPreview] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleFormat = (format: string, formatValue?: string) => {
    if (textareaRef.current) {
      formatMarkdown(textareaRef.current, format, formatValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Handle keyboard shortcuts
    if (handleKeyboardShortcut(e, textareaRef.current!)) {
      return;
    }

    // Handle Enter to submit
    if (e.key === 'Enter' && !e.shiftKey && onSubmit) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className={`markdown-editor ${className}`}>
      <MarkdownToolbar
        onFormat={handleFormat}
        showPreview={showPreview}
        onTogglePreview={() => setShowPreview(!showPreview)}
      />

      <div className="relative">
        {showPreview ? (
          <div className="min-h-[100px] max-h-[300px] overflow-y-auto p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-b-lg">
            {value ? (
              <MarkdownRenderer content={value} />
            ) : (
              <p className="text-gray-400 dark:text-gray-500 italic">
                Nothing to preview
              </p>
            )}
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            maxLength={maxLength}
            className="w-full min-h-[100px] max-h-[300px] p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-b-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50 resize-none"
          />
        )}
      </div>

      <div className="flex justify-between items-center mt-1 px-1 text-xs text-gray-500 dark:text-gray-400">
        <span>
          Markdown supported • Shift+Enter for new line
        </span>
        <span>
          {value.length}/{maxLength}
        </span>
      </div>
    </div>
  );
};
