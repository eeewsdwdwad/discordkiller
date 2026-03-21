import { useEffect, useState } from 'react';
import { useSocket } from './useSocket';

interface Activity {
  id: string;
  type: 'PLAYING' | 'STREAMING' | 'LISTENING' | 'WATCHING' | 'CUSTOM' | 'COMPETING';
  name: string;
  details?: string;
  state?: string;
  largeImage?: string;
  smallImage?: string;
  startTime?: string;
}

export function useActivity(userId: string) {
  const [activity, setActivity] = useState<Activity | null>(null);
  const [loading, setLoading] = useState(true);
  const socket = useSocket();

  useEffect(() => {
    loadActivity();
  }, [userId]);

  useEffect(() => {
    if (!socket) return;

    const handleActivityUpdate = (data: { userId: string; activity: Activity | null }) => {
      if (data.userId === userId) {
        setActivity(data.activity);
      }
    };

    socket.on('activity:update', handleActivityUpdate);

    return () => {
      socket.off('activity:update', handleActivityUpdate);
    };
  }, [socket, userId]);

  const loadActivity = async () => {
    try {
      const response = await fetch(`/api/users/${userId}/activity`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setActivity(data);
      }
    } catch (error) {
      console.error('Failed to load activity:', error);
    } finally {
      setLoading(false);
    }
  };

  return { activity, loading, refresh: loadActivity };
}
