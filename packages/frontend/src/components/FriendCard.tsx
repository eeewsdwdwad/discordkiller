import React, { useState, useEffect } from 'react';
import { User } from '../lib/friends-api';
import { StickyNote } from 'lucide-react';
import { notesApi } from '../lib/notes-api';
import Button from './Button';
import { useUserProfileModalStore } from '../stores/userProfileModalStore';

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
  const [hasNote, setHasNote] = useState(false);
  const { openProfile } = useUserProfileModalStore();

  useEffect(() => {
    checkForNote();
  }, [user.id]);

  const checkForNote = async () => {
    try {
      const note = await notesApi.getUserNote(user.id);
      setHasNote(!!note);
    } catch (err) {
      // Ignore errors
    }
  };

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
        <div
          className="relative cursor-pointer"
          onClick={() => openProfile(user.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openProfile(user.id);
            }
          }}
          aria-label={`View ${user.username}'s profile`}
        >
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
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3
              className="text-white font-medium cursor-pointer hover:underline"
              onClick={() => openProfile(user.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openProfile(user.id);
                }
              }}
            >
              {user.username}
            </h3>
            {hasNote && (
              <StickyNote className="w-4 h-4 text-yellow-500" />
            )}
          </div>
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
