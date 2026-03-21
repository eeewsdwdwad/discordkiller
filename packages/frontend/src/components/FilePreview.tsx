import React from 'react';

interface FilePreviewProps {
  file: File | { id: string; filename: string; originalName: string; mimetype: string; size: number };
  onRemove?: () => void;
  downloadUrl?: string;
}

export const FilePreview: React.FC<FilePreviewProps> = ({ file, onRemove, downloadUrl }) => {
  const isFile = file instanceof File;
  const mimetype = isFile ? file.type : file.mimetype;
  const isImage = mimetype?.startsWith('image/');
  const fileName = isFile ? file.name : file.originalName;
  const fileSize = file.size;

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = () => {
    const mt = file instanceof File ? file.type : file.mimetype;

    if (mt.startsWith('image/')) return '🖼️';
    if (mt.startsWith('video/')) return '🎥';
    if (mt.startsWith('audio/')) return '🎵';
    if (mt.includes('pdf')) return '📄';
    if (mt.includes('zip') || mt.includes('rar') || mt.includes('tar')) return '📦';
    if (mt.includes('word') || mt.includes('document')) return '📝';
    if (mt.includes('sheet') || mt.includes('excel')) return '📊';
    if (mt.includes('presentation') || mt.includes('powerpoint')) return '📽️';
    return '📎';
  };

  return (
    <div className="flex items-center gap-3 p-3 bg-background-secondary rounded-lg border border-border-primary hover:bg-background-hover transition-colors">
      {isImage && isFile ? (
        <img
          src={URL.createObjectURL(file as File)}
          alt={fileName}
          className="w-16 h-16 object-cover rounded border border-border-primary"
        />
      ) : isImage && downloadUrl ? (
        <img
          src={downloadUrl}
          alt={fileName}
          className="w-16 h-16 object-cover rounded border border-border-primary cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => window.open(downloadUrl, '_blank')}
        />
      ) : (
        <div className="w-16 h-16 flex items-center justify-center text-3xl bg-background-tertiary rounded border border-border-primary">
          {getFileIcon()}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary truncate">{fileName}</p>
        <p className="text-xs text-text-secondary">{formatFileSize(fileSize)}</p>
      </div>

      {downloadUrl && (
        <a
          href={downloadUrl}
          download={fileName}
          className="p-2 text-primary-500 hover:text-primary-400 transition-colors"
          title="Download"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        </a>
      )}

      {onRemove && (
        <button
          onClick={onRemove}
          className="p-2 text-error-500 hover:text-error-400 transition-colors"
          title="Remove"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
};
