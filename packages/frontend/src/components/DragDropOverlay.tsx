import React from 'react';
import { Upload } from 'lucide-react';

interface DragDropOverlayProps {
  isVisible: boolean;
}

export function DragDropOverlay({ isVisible }: DragDropOverlayProps) {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-90 pointer-events-none">
      <div className="flex flex-col items-center gap-4 p-8 bg-gray-800 rounded-lg border-2 border-dashed border-indigo-500">
        <Upload className="w-16 h-16 text-indigo-500" />
        <div className="text-center">
          <p className="text-xl font-semibold text-white mb-1">
            Drop files to upload
          </p>
          <p className="text-sm text-gray-400">
            You can upload up to 10 files at once
          </p>
        </div>
      </div>
    </div>
  );
}
