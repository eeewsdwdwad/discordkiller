import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useMessageStore } from '../stores/messageStore';
import { useNotificationStore } from '../stores/notificationStore';
import { useEventStore } from '../stores/eventStore';
import socketService from '../lib/socket';

export const useSocket = () => {
  const token = useAuthStore((state) => state.token);
  const handleNewMessage = useMessageStore((state) => state.handleNewMessage);
  const handleMessageUpdate = useMessageStore((state) => state.handleMessageUpdate);
  const handleMessageDelete = useMessageStore((state) => state.handleMessageDelete);
  const addNotification = useNotificationStore((state) => state.addNotification);

  // Event handlers
  const handleEventCreated = useEventStore((state) => state.handleEventCreated);
  const handleEventUpdated = useEventStore((state) => state.handleEventUpdated);
  const handleEventDeleted = useEventStore((state) => state.handleEventDeleted);
  const handleEventRSVP = useEventStore((state) => state.handleEventRSVP);
  const handleEventStarting = useEventStore((state) => state.handleEventStarting);

  useEffect(() => {
    if (!token) return;

    // Connect socket
    socketService.connect(token);

    // Message handlers
    socketService.onMessage(handleNewMessage);
    socketService.onMessageUpdate(handleMessageUpdate);
    socketService.onMessageDelete(handleMessageDelete);

    // Notification handler
    socketService.onNotification((notification) => {
      addNotification(notification);
    });

    // Event handlers
    socketService.onEventCreated(handleEventCreated);
    socketService.onEventUpdated(handleEventUpdated);
    socketService.onEventDeleted(handleEventDeleted);
    socketService.onEventRSVP(handleEventRSVP);
    socketService.onEventStarting((data) => {
      handleEventStarting(data);
      // Show notification for event starting
      addNotification({
        id: `event-starting-${data.id}`,
        type: 'EVENT_STARTING',
        title: 'Event Starting Soon',
        body: `"${data.name}" is starting in 5 minutes!`,
        data: { eventId: data.id, channelId: data.channelId },
        read: false,
        createdAt: new Date().toISOString(),
      });
    });

    return () => {
      socketService.disconnect();
    };
  }, [
    token,
    handleNewMessage,
    handleMessageUpdate,
    handleMessageDelete,
    addNotification,
    handleEventCreated,
    handleEventUpdated,
    handleEventDeleted,
    handleEventRSVP,
    handleEventStarting,
  ]);

  return socketService;
};
