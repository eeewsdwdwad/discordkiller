import { UserStatus } from '@nexus/shared';
import { StatusIndicator } from './StatusIndicator';

interface UserAvatarProps {
  username: string;
  avatar?: string;
  status?: UserStatus;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showStatus?: boolean;
  onContextMenu?: (e: React.MouseEvent) => void;
  onClick?: () => void;
  userId?: string;
}

const sizeConfig = {
  sm: { container: 'w-8 h-8', text: 'text-xs', status: 'sm' as const },
  md: { container: 'w-12 h-12', text: 'text-sm', status: 'md' as const },
  lg: { container: 'w-16 h-16', text: 'text-lg', status: 'md' as const },
  xl: { container: 'w-24 h-24', text: 'text-2xl', status: 'lg' as const },
};

export function UserAvatar({
  username,
  avatar,
  status = UserStatus.OFFLINE,
  size = 'md',
  showStatus = false,
  onContextMenu,
  onClick
}: UserAvatarProps) {
  const config = sizeConfig[size];
  const initials = username.slice(0, 2).toUpperCase();
  const isClickable = onClick || onContextMenu;

  return (
    <div
      className="relative inline-block"
      onContextMenu={onContextMenu}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      } : undefined}
      aria-label={onClick ? `View ${username}'s profile` : undefined}
    >
      {avatar ? (
        <img
          src={avatar}
          alt={username}
          className={`${config.container} rounded-full object-cover bg-gray-700 ${isClickable ? 'cursor-pointer' : ''}`}
        />
      ) : (
        <div
          className={`${config.container} ${config.text} rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-semibold text-white ${isClickable ? 'cursor-pointer' : ''}`}
        >
          {initials}
        </div>
      )}
      {showStatus && (
        <div className="absolute bottom-0 right-0 translate-x-1 translate-y-1">
          <StatusIndicator status={status} size={config.status} />
        </div>
      )}
    </div>
  );
}
