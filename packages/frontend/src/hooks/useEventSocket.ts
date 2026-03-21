import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useEventStore } from '../stores/eventStore';
import { socketService } from '../lib/socket';

export const useEventSocket = () => {
  const token = useAuthStore((state) => state.token);
  const handleEventCreated = useEventStore((state) => state.handleEventCreated);
  const handleEventUpdated = useEventStore((state) => state.handleEventUpdated);
  const handleEventDeleted = useEventStore((state) => state.handleEventDeleted);
  const handleEventRSVP = useEventStore((state) => state.handleEventRSVP);
  const handleEventStarting = useEventStore((state) => state.handleEventStarting);

  useEffect(() => {
    if (!token) return;

    // Event handlers
    socketService.onEventCreated(handleEventCreated);
    socketService.onEventUpdated(handleEventUpdated);
    socketService.onEventDeleted(handleEventDeleted);
    socketService.onEventRSVP(handleEventRSVP);
    socketService.onEventStarting(handleEventStarting);

    return () => {
      socketService.off('event:created');
      socketService.off('event:updated');
      socketService.off('event:deleted');
      socketService.off('event:rsvp');
      socketService.off('event:starting');
    };
  }, [
    token,
    handleEventCreated,
    handleEventUpdated,
    handleEventDeleted,
    handleEventRSVP,
    handleEventStarting,
  ]);
};
