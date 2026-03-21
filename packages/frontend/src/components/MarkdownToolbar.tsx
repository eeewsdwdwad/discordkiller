import React from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  FileCode,
  Quote,
  List,
  ListOrdered,
  Link,
  Eye,
  EyeOff,
} from 'lucide-react';

interface MarkdownToolbarProps {
  onFormat: (format: string, value?: string) => void;
  showPreview: boolean;
  onTogglePreview: () => void;
}

export const MarkdownToolbar: React.FC<MarkdownToolbarProps> = ({
  onFormat,
  showPreview,
  onTogglePreview,
}) => {
  const buttons = [
    { icon: Bold, format: 'bold', title: 'Bold (Ctrl+B)' },
    { icon: Italic, format: 'italic', title: 'Italic (Ctrl+I)' },
    { icon: Underline, format: 'underline', title: 'Underline (Ctrl+U)' },
    { icon: Strikethrough, format: 'strikethrough', title: 'Strikethrough' },
    { icon: Code, format: 'code', title: 'Inline Code' },
    { icon: FileCode, format: 'codeblock', title: 'Code Block' },
    { icon: Quote, format: 'quote', title: 'Quote' },
    { icon: List, format: 'ul', title: 'Unordered List' },
    { icon: ListOrdered, format: 'ol', title: 'Ordered List' },
    { icon: Link, format: 'link', title: 'Link' },
  ];

  return (
    <div className="flex items-center gap-1 p-2 bg-gray-100 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600 rounded-t-lg">
      {buttons.map(({ icon: Icon, format, title }) => (
        <button
          key={format}
          type="button"
          onClick={() => onFormat(format)}
          className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
          title={title}
        >
          <Icon className="w-4 h-4" />
        </button>
      ))}

      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={onTogglePreview}
          className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
          title={showPreview ? 'Hide Preview' : 'Show Preview'}
        >
          {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};
