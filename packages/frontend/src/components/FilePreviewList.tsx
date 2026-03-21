import React from 'react';
import { X, FileIcon, Image as ImageIcon, Film, Music, FileText } from 'lucide-react';

interface FileWithPreview {
  file: File;
  id: string;
  preview?: string;
  progress?: number;
  error?: string;
}

interface FilePreviewListProps {
  files: FileWithPreview[];
  onRemove: (id: string) => void;
  onCancel?: (id: string) => void;
}

export function FilePreviewList({ files, onRemove, onCancel }: FilePreviewListProps) {
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) return <ImageIcon className="w-5 h-5" />;
    if (file.type.startsWith('video/')) return <Film className="w-5 h-5" />;
    if (file.type.startsWith('audio/')) return <Music className="w-5 h-5" />;
    if (file.type.includes('pdf') || file.type.includes('document')) return <FileText className="w-5 h-5" />;
    return <FileIcon className="w-5 h-5" />;
  };

  if (files.length === 0) return null;

  return (
    <div className="space-y-2 mb-3">
      {files.map((item) => {
        const isImage = item.file.type.startsWith('image/');
        const isUploading = item.progress !== undefined && item.progress < 100;

        return (
          <div
            key={item.id}
            className="flex items-center gap-3 p-3 bg-gray-700 rounded-lg border border-gray-600"
          >
            {/* Thumbnail or Icon */}
            {isImage && item.preview ? (
              <img
                src={item.preview}
                alt={item.file.name}
                className="w-12 h-12 object-cover rounded border border-gray-600"
              />
            ) : (
              <div className="w-12 h-12 flex items-center justify-center bg-gray-600 rounded border border-gray-500 text-gray-300">
                {getFileIcon(item.file)}
              </div>
            )}

            {/* File Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {item.file.name}
              </p>
              <p className="text-xs text-gray-400">
                {formatFileSize(item.file.size)}
              </p>

              {/* Progress Bar */}
              {isUploading && (
                <div className="mt-1 w-full bg-gray-600 rounded-full h-1.5">
                  <div
                    className="bg-indigo-500 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              )}

              {/* Error Message */}
              {item.error && (
                <p className="text-xs text-red-400 mt-1">{item.error}</p>
              )}
            </div>

            {/* Remove/Cancel Button */}
            <button
              onClick={() => isUploading && onCancel ? onCancel(item.id) : onRemove(item.id)}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-600 rounded transition-colors"
              title={isUploading ? 'Cancel upload' : 'Remove file'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
