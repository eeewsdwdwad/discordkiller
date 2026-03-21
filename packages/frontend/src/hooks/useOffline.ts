import { useEffect } from 'react';
import { useOfflineStore } from '../stores/offlineStore';
import { syncService } from '../lib/syncService';
import { messageQueue } from '../lib/messageQueue';
import { useAuthStore } from '../stores/authStore';

export function useOffline() {
  const { isOnline, setOnline, setQueuedMessagesCount } = useOfflineStore();
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    // Initialize queue count
    messageQueue.getQueueCount().then(setQueuedMessagesCount);

    // Handle online/offline events
    const handleOnline = async () => {
      console.log('[Offline] Connection restored');
      setOnline(true);

      // Sync queued messages when coming back online
      if (user) {
        try {
          await syncService.fullSync(user.id);
        } catch (error) {
          console.error('[Offline] Sync failed:', error);
        }
      }
    };

    const handleOffline = () => {
      console.log('[Offline] Connection lost');
      setOnline(false);
    };

    // Set initial state
    setOnline(navigator.onLine);

    // Add event listeners
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [user, setOnline, setQueuedMessagesCount]);

  return {
    isOnline,
  };
}
