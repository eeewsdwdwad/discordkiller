import { useEffect, useState } from 'react';
import { Music, Gamepad2, Tv, Trophy, X } from 'lucide-react';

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

interface ActivityCardProps {
  activity: Activity;
  showElapsedTime?: boolean;
}

export function ActivityCard({ activity, showElapsedTime = true }: ActivityCardProps) {
  const [elapsedTime, setElapsedTime] = useState('');

  useEffect(() => {
    if (!showElapsedTime || !activity.startTime) return;

    const updateElapsed = () => {
      const start = new Date(activity.startTime!);
      const now = new Date();
      const diff = Math.floor((now.getTime() - start.getTime()) / 1000);

      const hours = Math.floor(diff / 3600);
      const minutes = Math.floor((diff % 3600) / 60);
      const seconds = diff % 60;

      if (hours > 0) {
        setElapsedTime(`${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      } else {
        setElapsedTime(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      }
    };

    updateElapsed();
    const interval = setInterval(updateElapsed, 1000);

    return () => clearInterval(interval);
  }, [activity.startTime, showElapsedTime]);

  const getActivityIcon = () => {
    switch (activity.type) {
      case 'PLAYING':
        return <Gamepad2 className="w-4 h-4" />;
      case 'LISTENING':
        return <Music className="w-4 h-4" />;
      case 'WATCHING':
        return <Tv className="w-4 h-4" />;
      case 'COMPETING':
        return <Trophy className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const getActivityLabel = () => {
    switch (activity.type) {
      case 'PLAYING':
        return 'Playing';
      case 'LISTENING':
        return 'Listening to';
      case 'WATCHING':
        return 'Watching';
      case 'COMPETING':
        return 'Competing in';
      case 'STREAMING':
        return 'Streaming';
      default:
        return '';
    }
  };

  return (
    <div className="flex items-start gap-3 p-3 bg-gray-800 rounded-lg">
      {activity.largeImage && (
        <div className="relative flex-shrink-0">
          <img
            src={activity.largeImage}
            alt={activity.name}
            className="w-16 h-16 rounded-lg object-cover"
          />
          {activity.smallImage && (
            <img
              src={activity.smallImage}
              alt=""
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-gray-800"
            />
          )}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
          {getActivityIcon()}
          <span>{getActivityLabel()}</span>
        </div>

        <div className="font-semibold text-white truncate">{activity.name}</div>

        {activity.details && (
          <div className="text-sm text-gray-300 truncate">{activity.details}</div>
        )}

        {activity.state && (
          <div className="text-sm text-gray-400 truncate">{activity.state}</div>
        )}

        {showElapsedTime && elapsedTime && (
          <div className="text-xs text-gray-500 mt-1">{elapsedTime} elapsed</div>
        )}
      </div>
    </div>
  );
}
