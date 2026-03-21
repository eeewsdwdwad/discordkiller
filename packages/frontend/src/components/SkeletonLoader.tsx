import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => {
  return (
    <div
      className={`animate-pulse bg-gray-700 rounded ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
};

export const SkeletonCircle: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  return (
    <div
      className={`animate-pulse bg-gray-700 rounded-full ${sizeClasses[size]}`}
      role="status"
      aria-label="Loading"
    />
  );
};

export const SkeletonText: React.FC<{ lines?: number; className?: string }> = ({
  lines = 1,
  className = ''
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={`h-4 ${i === lines - 1 && lines > 1 ? 'w-3/4' : 'w-full'}`}
        />
      ))}
    </div>
  );
};

export const ServerListSkeleton: React.FC = () => {
  return (
    <div className="w-20 bg-gray-900 flex flex-col items-center py-3 space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <SkeletonCircle key={i} size="md" />
      ))}
    </div>
  );
};

export const ChannelListSkeleton: React.FC = () => {
  return (
    <div className="w-60 bg-gray-800 p-3">
      <div className="space-y-4">
        <div>
          <Skeleton className="h-4 w-24 mb-2" />
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        </div>
        <div>
          <Skeleton className="h-4 w-28 mb-2" />
          <div className="space-y-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const MessageListSkeleton: React.FC = () => {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex gap-3">
          <SkeletonCircle size="md" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
            <SkeletonText lines={Math.floor(Math.random() * 2) + 1} />
          </div>
        </div>
      ))}
    </div>
  );
};

export const MemberListSkeleton: React.FC = () => {
  return (
    <div className="p-4 space-y-3">
      <Skeleton className="h-4 w-32 mb-4" />
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <SkeletonCircle size="sm" />
          <Skeleton className="h-4 flex-1" />
        </div>
      ))}
    </div>
  );
};

export const FriendCardSkeleton: React.FC = () => {
  return (
    <div className="flex items-center gap-4 p-4 bg-gray-800 rounded-lg">
      <SkeletonCircle size="lg" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-24" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-9 w-20" />
        <Skeleton className="h-9 w-20" />
      </div>
    </div>
  );
};

export const FriendsListSkeleton: React.FC = () => {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <FriendCardSkeleton key={i} />
      ))}
    </div>
  );
};

export const EventCardSkeleton: React.FC = () => {
  return (
    <div className="bg-gray-800 rounded-lg p-4 space-y-3">
      <Skeleton className="h-6 w-3/4" />
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-32" />
      </div>
      <SkeletonText lines={2} />
      <div className="flex gap-2">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-24" />
      </div>
    </div>
  );
};

export const EventsListSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <EventCardSkeleton key={i} />
      ))}
    </div>
  );
};

export const DMListSkeleton: React.FC = () => {
  return (
    <div className="space-y-2 p-3">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-2">
          <SkeletonCircle size="md" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-48" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const SettingsPageSkeleton: React.FC = () => {
  return (
    <div className="p-6 space-y-6">
      <Skeleton className="h-8 w-48 mb-6" />
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
};
