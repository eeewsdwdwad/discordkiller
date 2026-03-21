import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useMessageStore } from '../stores/messageStore';
import { useNotificationStore } from '../stores/notificationStore';
import { useEventStore } from '../stores/eventStore';
import { socketService } from '../lib/socket';

export const useSocket = () => {
  const user = useAuthStore((state) => state.user);
  const addMessage = useMessageStore((state) => state.addMessage);
  const updateMessageInStore = useMessageStore((state) => state.updateMessageInStore);
  const removeMessage = useMessageStore((state) => state.removeMessage);
  const addNotification = useNotificationStore((state) => state.addNotification);

  // Event handlers
  const handleEventCreated = useEventStore((state) => state.handleEventCreated);
  const handleEventUpdated = useEventStore((state) => state.handleEventUpdated);
  const handleEventDeleted = useEventStore((state) => state.handleEventDeleted);
  const handleEventRSVP = useEventStore((state) => state.handleEventRSVP);
  const handleEventStarting = useEventStore((state) => state.handleEventStarting);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token || !user) return;

    // Connect socket
    socketService.connect(token, user.id);

    // Message handlers
    socketService.onMessage((message: any) => addMessage(message));
    socketService.onMessageUpdate((message: any) => updateMessageInStore(message));
    socketService.onMessageDelete((data: any) => removeMessage(data.id, data.channelId));

    // Notification handler
    socketService.onNotification((notification: any) => {
      addNotification(notification);
    });

    // Event handlers
    socketService.onEventCreated(handleEventCreated);
    socketService.onEventUpdated(handleEventUpdated);
    socketService.onEventDeleted(handleEventDeleted);
    socketService.onEventRSVP(handleEventRSVP);
    socketService.onEventStarting((data: any) => {
      handleEventStarting(data);
      // Show notification for event starting
      addNotification({
        id: `event-starting-${data.id}`,
        userId: user.id,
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
    user,
    addMessage,
    updateMessageInStore,
    removeMessage,
    addNotification,
    handleEventCreated,
    handleEventUpdated,
    handleEventDeleted,
    handleEventRSVP,
    handleEventStarting,
  ]);

  return socketService;
};
