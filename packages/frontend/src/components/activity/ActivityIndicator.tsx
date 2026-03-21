import { Activity } from 'lucide-react';

interface ActivityIndicatorProps {
  hasActivity: boolean;
  activityType?: 'PLAYING' | 'STREAMING' | 'LISTENING' | 'WATCHING' | 'CUSTOM' | 'COMPETING';
  size?: 'sm' | 'md' | 'lg';
}

export function ActivityIndicator({ hasActivity, activityType, size = 'md' }: ActivityIndicatorProps) {
  if (!hasActivity) return null;

  const sizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  const getColor = () => {
    switch (activityType) {
      case 'PLAYING':
        return 'bg-green-500';
      case 'STREAMING':
        return 'bg-purple-500';
      case 'LISTENING':
        return 'bg-green-600';
      case 'WATCHING':
        return 'bg-red-500';
      case 'COMPETING':
        return 'bg-yellow-500';
      default:
        return 'bg-blue-500';
    }
  };

  return (
    <div className="relative inline-block">
      <div className={`absolute -bottom-0.5 -right-0.5 ${sizeClasses[size]} ${getColor()} rounded-full border-2 border-gray-900 flex items-center justify-center`}>
        <Activity className="w-2 h-2 text-white" />
      </div>
    </div>
  );
}
