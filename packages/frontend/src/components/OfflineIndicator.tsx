import { useOfflineStore } from '../stores/offlineStore';
import { WifiOff, Wifi, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function OfflineIndicator() {
  const { isOnline, queuedMessagesCount, lastSyncTime } = useOfflineStore();

  if (isOnline && queuedMessagesCount === 0) {
    return null;
  }

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 shadow-lg ${
        isOnline ? 'bg-yellow-500' : 'bg-red-500'
      } text-white`}
    >
      <div className="flex items-center gap-3">
        {isOnline ? (
          <Wifi className="h-5 w-5" />
        ) : (
          <WifiOff className="h-5 w-5" />
        )}
        <div className="flex flex-col">
          <span className="font-semibold">
            {isOnline ? 'Syncing...' : 'You are offline'}
          </span>
          {queuedMessagesCount > 0 && (
            <span className="text-sm">
              {queuedMessagesCount} message{queuedMessagesCount !== 1 ? 's' : ''} queued
            </span>
          )}
          {lastSyncTime && isOnline && (
            <span className="text-xs opacity-90 flex items-center gap-1 mt-1">
              <Clock className="h-3 w-3" />
              Last synced {formatDistanceToNow(lastSyncTime, { addSuffix: true })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
