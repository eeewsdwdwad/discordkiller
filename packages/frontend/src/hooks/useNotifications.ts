import { useEffect } from 'react';
import { useNotificationStore } from '../stores/notificationStore';
import { socketService } from '../lib/socket';
import { useAuthStore } from '../stores/authStore';

/**
 * Hook to initialize notification system
 * - Fetches initial unread count
 * - Sets up Socket.IO listener for new notifications
 * - Requests notification permission
 */
export const useNotifications = () => {
  const { user } = useAuthStore();
  const { fetchUnreadCount, addNotification, requestPermission } = useNotificationStore();

  useEffect(() => {
    if (!user) return;

    // Fetch initial unread count
    fetchUnreadCount();

    // Request notification permission on mount
    requestPermission();

    // Listen for new notifications via Socket.IO
    const handleNewNotification = (notification: any) => {
      addNotification(notification);
    };

    socketService.onNotification(handleNewNotification);

    return () => {
      socketService.off('notification:new', handleNewNotification);
    };
  }, [user, fetchUnreadCount, addNotification, requestPermission]);
};
