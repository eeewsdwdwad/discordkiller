import React from 'react';
import { User } from '../lib/friends-api';
import Button from './Button';

interface FriendCardProps {
  user: User;
  type: 'friend' | 'request' | 'suggestion' | 'blocked';
  mutualServers?: number;
  onAccept?: () => void;
  onDecline?: () => void;
  onRemove?: () => void;
  onBlock?: () => void;
  onUnblock?: () => void;
  onAddFriend?: () => void;
}

const FriendCard: React.FC<FriendCardProps> = ({
  user,
  type,
  mutualServers,
  onAccept,
  onDecline,
  onRemove,
  onBlock,
  onUnblock,
  onAddFriend,
}) => {
  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'ONLINE':
        return 'bg-green-500';
      case 'IDLE':
        return 'bg-yellow-500';
      case 'DND':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg hover:bg-gray-750 transition-colors">
      <div className="flex items-center space-x-3">
        <div className="relative">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.username}
              className="w-12 h-12 rounded-full"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-white font-semibold">
              {user.username[0].toUpperCase()}
            </div>
          )}
          {type === 'friend' && (
            <div
              className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-gray-800 ${getStatusColor(
                user.status
              )}`}
            />
          )}
        </div>
        <div>
          <h3 className="text-white font-medium">{user.username}</h3>
          {user.customStatus && (
            <p className="text-sm text-gray-400">{user.customStatus}</p>
          )}
          {user.bio && type !== 'friend' && (
            <p className="text-sm text-gray-400 max-w-md truncate">{user.bio}</p>
          )}
          {mutualServers !== undefined && mutualServers > 0 && (
            <p className="text-xs text-gray-500">
              {mutualServers} mutual server{mutualServers !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-2">
        {type === 'request' && (
          <>
            <Button onClick={onAccept} variant="primary" size="sm">
              Accept
            </Button>
            <Button onClick={onDecline} variant="secondary" size="sm">
              Decline
            </Button>
          </>
        )}

        {type === 'friend' && (
          <>
            <Button onClick={onRemove} variant="secondary" size="sm">
              Remove
            </Button>
            <Button onClick={onBlock} variant="danger" size="sm">
              Block
            </Button>
          </>
        )}

        {type === 'suggestion' && (
          <Button onClick={onAddFriend} variant="primary" size="sm">
            Add Friend
          </Button>
        )}

        {type === 'blocked' && (
          <Button onClick={onUnblock} variant="secondary" size="sm">
            Unblock
          </Button>
        )}
      </div>
    </div>
  );
};

export default FriendCard;
