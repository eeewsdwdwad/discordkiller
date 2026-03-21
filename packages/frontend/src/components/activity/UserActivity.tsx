import { useEffect, useState } from 'react';
import { useSocket } from '../../hooks/useSocket';
import { api } from '../../lib/api';
import { ActivityCard } from './ActivityCard';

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

interface UserActivityProps {
  userId: string;
}

export function UserActivity({ userId }: UserActivityProps) {
  const [activity, setActivity] = useState<Activity | null>(null);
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
      const response = await api.get(`/users/${userId}/activity`);
      setActivity(response.data);
    } catch (error) {
      console.error('Failed to load user activity:', error);
    }
  };

  if (!activity) {
    return null;
  }

  return <ActivityCard activity={activity} />;
}
