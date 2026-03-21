import { UserStatus } from '@nexus/shared';

interface StatusIndicatorProps {
  status: UserStatus;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const statusConfig = {
  [UserStatus.ONLINE]: { color: 'bg-green-500', label: 'Online' },
  [UserStatus.IDLE]: { color: 'bg-yellow-500', label: 'Idle' },
  [UserStatus.DND]: { color: 'bg-red-500', label: 'Do Not Disturb' },
  [UserStatus.OFFLINE]: { color: 'bg-gray-500', label: 'Offline' },
};

const sizeConfig = {
  sm: 'w-2 h-2',
  md: 'w-3 h-3',
  lg: 'w-4 h-4',
};

export function StatusIndicator({ status, size = 'md', showLabel = false, className = '' }: StatusIndicatorProps) {
  const config = statusConfig[status] || statusConfig[UserStatus.OFFLINE];
  const sizeClass = sizeConfig[size];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`${sizeClass} ${config.color} rounded-full border-2 border-gray-900`} />
      {showLabel && <span className="text-sm text-gray-300">{config.label}</span>}
    </div>
  );
}
