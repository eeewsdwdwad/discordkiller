import React, { useState, useEffect } from 'react';
import FriendCard from '../components/FriendCard';
import { FriendsListSkeleton } from '../components/SkeletonLoader';
import {
  getFriends,
  getOnlineFriends,
  getPendingRequests,
  getBlockedUsers,
  getFriendSuggestions,
  acceptFriendRequest,
  declineFriendRequest,
  removeFriend,
  blockUser,
  unblockUser,
  sendFriendRequest,
  Friend,
  FriendRequest,
  BlockedUser,
  FriendSuggestion,
} from '../lib/friends-api';
import { socket } from '../lib/socket';

type Tab = 'all' | 'online' | 'pending' | 'suggestions' | 'blocked';

const FriendsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('all');
  const [friends, setFriends] = useState<Friend[]>([]);
  const [onlineFriends, setOnlineFriends] = useState<Friend[]>([]);
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [suggestions, setSuggestions] = useState<FriendSuggestion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    setupSocketListeners();

    return () => {
      socket.off('friend:request');
      socket.off('friend:accepted');
      socket.off('friend:removed');
    };
  }, []);

  const setupSocketListeners = () => {
    socket.on('friend:request', () => {
      loadPendingRequests();
    });

    socket.on('friend:accepted', () => {
      loadFriends();
      loadOnlineFriends();
    });

    socket.on('friend:removed', () => {
      loadFriends();
      loadOnlineFriends();
    });
  };

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadFriends(),
        loadOnlineFriends(),
        loadPendingRequests(),
        loadSuggestions(),
      ]);
    } catch (error) {
      console.error('Failed to load friends data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFriends = async () => {
    const data = await getFriends();
    setFriends(data);
  };

  const loadOnlineFriends = async () => {
    const data = await getOnlineFriends();
    setOnlineFriends(data);
  };

  const loadPendingRequests = async () => {
    const data = await getPendingRequests();
    setPendingRequests(data);
  };

  const loadBlockedUsers = async () => {
    const data = await getBlockedUsers();
    setBlockedUsers(data);
  };

  const loadSuggestions = async () => {
    const data = await getFriendSuggestions();
    setSuggestions(data);
  };

  const handleAcceptRequest = async (requestId: string) => {
    try {
      await acceptFriendRequest(requestId);
      await Promise.all([loadFriends(), loadPendingRequests(), loadOnlineFriends()]);
    } catch (error) {
      console.error('Failed to accept friend request:', error);
    }
  };

  const handleDeclineRequest = async (requestId: string) => {
    try {
      await declineFriendRequest(requestId);
      await loadPendingRequests();
    } catch (error) {
      console.error('Failed to decline friend request:', error);
    }
  };

  const handleRemoveFriend = async (friendshipId: string) => {
    try {
      await removeFriend(friendshipId);
      await Promise.all([loadFriends(), loadOnlineFriends()]);
    } catch (error) {
      console.error('Failed to remove friend:', error);
    }
  };

  const handleBlockUser = async (userId: string, friendshipId?: string) => {
    try {
      await blockUser(userId);
      if (friendshipId) {
        await Promise.all([loadFriends(), loadOnlineFriends()]);
      }
      if (activeTab === 'blocked') {
        await loadBlockedUsers();
      }
    } catch (error) {
      console.error('Failed to block user:', error);
    }
  };

  const handleUnblockUser = async (userId: string) => {
    try {
      await unblockUser(userId);
      await loadBlockedUsers();
    } catch (error) {
      console.error('Failed to unblock user:', error);
    }
  };

  const handleAddFriend = async (userId: string) => {
    try {
      await sendFriendRequest(userId);
      await loadSuggestions();
    } catch (error) {
      console.error('Failed to send friend request:', error);
    }
  };

  const handleTabChange = async (tab: Tab) => {
    setActiveTab(tab);
    if (tab === 'blocked' && blockedUsers.length === 0) {
      await loadBlockedUsers();
    }
  };

  const renderContent = () => {
    if (loading) {
      return <FriendsListSkeleton />;
    }

    switch (activeTab) {
      case 'all':
        return (
          <div className="space-y-2">
            {friends.length === 0 ? (
              <div className="text-center py-16">
                <div className="mb-4 text-6xl">👥</div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">No friends yet</h3>
                <p className="text-sm text-text-secondary">
                  Add some friends to get started! Check out the suggestions tab.
                </p>
              </div>
            ) : (
              friends.map((f) => (
                <FriendCard
                  key={f.friendshipId}
                  user={f.friend}
                  type="friend"
                  onRemove={() => handleRemoveFriend(f.friendshipId)}
                  onBlock={() => handleBlockUser(f.friend.id, f.friendshipId)}
                />
              ))
            )}
          </div>
        );

      case 'online':
        return (
          <div className="space-y-2">
            {onlineFriends.length === 0 ? (
              <div className="text-center py-16">
                <div className="mb-4 text-6xl">💤</div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">No friends online</h3>
                <p className="text-sm text-text-secondary">
                  Your friends are currently offline. Check back later!
                </p>
              </div>
            ) : (
              onlineFriends.map((f) => (
                <FriendCard
                  key={f.friendshipId}
                  user={f.friend}
                  type="friend"
                  onRemove={() => handleRemoveFriend(f.friendshipId)}
                  onBlock={() => handleBlockUser(f.friend.id, f.friendshipId)}
                />
              ))
            )}
          </div>
        );

      case 'pending':
        return (
          <div className="space-y-2">
            {pendingRequests.length === 0 ? (
              <div className="text-center py-16">
                <div className="mb-4 text-6xl">📭</div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">No pending requests</h3>
                <p className="text-sm text-text-secondary">
                  You're all caught up! No friend requests at the moment.
                </p>
              </div>
            ) : (
              pendingRequests.map((request) => (
                <FriendCard
                  key={request.id}
                  user={request.user}
                  type="request"
                  onAccept={() => handleAcceptRequest(request.id)}
                  onDecline={() => handleDeclineRequest(request.id)}
                />
              ))
            )}
          </div>
        );

      case 'suggestions':
        return (
          <div className="space-y-2">
            {suggestions.length === 0 ? (
              <div className="text-center py-16">
                <div className="mb-4 text-6xl">🔍</div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">No suggestions available</h3>
                <p className="text-sm text-text-secondary">
                  Join more servers to discover people you might know!
                </p>
              </div>
            ) : (
              suggestions.map((suggestion) => (
                <FriendCard
                  key={suggestion.user.id}
                  user={suggestion.user}
                  type="suggestion"
                  mutualServers={suggestion.mutualServers}
                  onAddFriend={() => handleAddFriend(suggestion.user.id)}
                />
              ))
            )}
          </div>
        );

      case 'blocked':
        return (
          <div className="space-y-2">
            {blockedUsers.length === 0 ? (
              <div className="text-center py-16">
                <div className="mb-4 text-6xl">✅</div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">No blocked users</h3>
                <p className="text-sm text-text-secondary">
                  You haven't blocked anyone. Keep your space positive!
                </p>
              </div>
            ) : (
              blockedUsers.map((block) => (
                <FriendCard
                  key={block.id}
                  user={block.blocked}
                  type="blocked"
                  onUnblock={() => handleUnblockUser(block.blocked.id)}
                />
              ))
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background-primary">
      <div className="flex-shrink-0 border-b border-border-primary p-4">
        <h1 className="text-2xl font-bold text-text-primary mb-4">Friends</h1>

        <div className="flex items-center space-x-4 mb-4">
          <button
            onClick={() => handleTabChange('all')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'all'
                ? 'bg-primary-500 text-white'
                : 'text-text-secondary hover:text-text-primary hover:bg-background-tertiary'
            }`}
          >
            All Friends
            {friends.length > 0 && (
              <span className="ml-2 text-xs bg-background-tertiary px-2 py-1 rounded-full">
                {friends.length}
              </span>
            )}
          </button>

          <button
            onClick={() => handleTabChange('online')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'online'
                ? 'bg-primary-500 text-white'
                : 'text-text-secondary hover:text-text-primary hover:bg-background-tertiary'
            }`}
          >
            Online
            {onlineFriends.length > 0 && (
              <span className="ml-2 text-xs bg-success-500 px-2 py-1 rounded-full">
                {onlineFriends.length}
              </span>
            )}
          </button>

          <button
            onClick={() => handleTabChange('pending')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'pending'
                ? 'bg-primary-500 text-white'
                : 'text-text-secondary hover:text-text-primary hover:bg-background-tertiary'
            }`}
          >
            Pending
            {pendingRequests.length > 0 && (
              <span className="ml-2 text-xs bg-warning-500 px-2 py-1 rounded-full">
                {pendingRequests.length}
              </span>
            )}
          </button>

          <button
            onClick={() => handleTabChange('suggestions')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'suggestions'
                ? 'bg-primary-500 text-white'
                : 'text-text-secondary hover:text-text-primary hover:bg-background-tertiary'
            }`}
          >
            Suggestions
          </button>

          <button
            onClick={() => handleTabChange('blocked')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'blocked'
                ? 'bg-primary-500 text-white'
                : 'text-text-secondary hover:text-text-primary hover:bg-background-tertiary'
            }`}
          >
            Blocked
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">{renderContent()}</div>
    </div>
  );
};

export default FriendsPage;
