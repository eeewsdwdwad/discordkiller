import React, { useState } from 'react';
import { ChevronRight, Hash } from 'lucide-react';

interface ThreadBreadcrumb {
  id: string;
  name: string;
  type: 'channel' | 'thread';
}

interface ThreadNavigationProps {
  breadcrumbs: ThreadBreadcrumb[];
  onNavigate: (id: string, type: 'channel' | 'thread') => void;
}

export const ThreadNavigation: React.FC<ThreadNavigationProps> = ({
  breadcrumbs,
  onNavigate,
}) => {
  if (breadcrumbs.length === 0) return null;

  return (
    <div className="flex items-center gap-1 px-4 py-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
      {breadcrumbs.map((crumb, index) => (
        <React.Fragment key={crumb.id}>
          {index > 0 && (
            <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
          )}
          <button
            onClick={() => onNavigate(crumb.id, crumb.type)}
            className="flex items-center gap-1.5 px-2 py-1 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors whitespace-nowrap"
          >
            {crumb.type === 'channel' && <Hash className="w-4 h-4" />}
            {crumb.name}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
};
