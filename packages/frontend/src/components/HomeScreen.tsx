import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserPlus,
  Plus,
  Compass,
  MessageCircle,
  TrendingUp,
  Sparkles,
  Users,
  Clock,
  ArrowRight,
  Circle
} from 'lucide-react';
import { dmsApi, DMConversation } from '../lib/dmsApi';
import { friendsApi, Friend as FriendType } from '../lib/api/friends';
import { feedApi, ActivityFeedItem } from '../lib/api/feed';
import { useAuthStore } from '../stores/authStore';

export function HomeScreen() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [conversations, setConversations] = useState<DMConversation[]>([]);
  const [friends, setFriends] = useState<FriendType[]>([]);
  const [activities, setActivities] = useState<ActivityFeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [friendsLoading, setFriendsLoading] = useState(true);
  const [activitiesLoading, setActivitiesLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([
      loadConversations(),
      loadFriends(),
      loadActivities(),
    ]);
  };

  const loadConversations = async () => {
    try {
      const response = await dmsApi.getConversations();
      setConversations(response.data.slice(0, 4)); // Show only 4 recent
    } catch (error) {
      console.error('Failed to load conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFriends = async () => {
    try {
      const friendsList = await friendsApi.getFriends();
      setFriends(friendsList.slice(0, 8)); // Show only 8 friends
    } catch (error) {
      console.error('Failed to load friends:', error);
    } finally {
      setFriendsLoading(false);
    }
  };

  const loadActivities = async () => {
    try {
      const feed = await feedApi.getActivityFeed(10);
      setActivities(feed);
    } catch (error) {
      console.error('Failed to load activity feed:', error);
    } finally {
      setActivitiesLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ONLINE': return 'bg-success-500';
      case 'IDLE': return 'bg-warning-500';
      case 'DND': return 'bg-error-500';
      default: return 'bg-text-muted';
    }
  };

  const getInitials = (name: string) => {
    return name.slice(0, 2).toUpperCase();
  };

  const formatTimestamp = (timestamp: string) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="flex-1 bg-background-primary overflow-y-auto">
      <div className="max-w-6xl mx-auto p-6">
        {/* Welcome header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">
            Welcome back, {user?.username}
          </h1>
          <p className="text-text-secondary">
            Your home for friends, messages, and communities
          </p>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <button
            onClick={() => navigate('/friends')}
            className="bg-background-secondary hover:bg-background-tertiary rounded-lg p-6 text-left transition-colors"
          >
            <UserPlus className="w-8 h-8 text-primary-500 mb-3" />
            <h3 className="text-text-primary font-semibold text-lg mb-1">Add Friend</h3>
            <p className="text-text-secondary text-sm">Expand your network</p>
          </button>

          <button
            onClick={() => navigate('/servers/create')}
            className="bg-background-secondary hover:bg-background-tertiary rounded-lg p-6 text-left transition-colors"
          >
            <Plus className="w-8 h-8 text-primary-500 mb-3" />
            <h3 className="text-text-primary font-semibold text-lg mb-1">Create Server</h3>
            <p className="text-text-secondary text-sm">Start your community</p>
          </button>

          <button
            onClick={() => navigate('/discovery')}
            className="bg-background-secondary hover:bg-background-tertiary rounded-lg p-6 text-left transition-colors"
          >
            <Compass className="w-8 h-8 text-primary-500 mb-3" />
            <h3 className="text-text-primary font-semibold text-lg mb-1">Explore</h3>
            <p className="text-text-secondary text-sm">Discover communities</p>
          </button>
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-12 gap-6">
          {/* Friends list - larger column */}
          <div className="col-span-5">
            <div className="bg-background-secondary rounded-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary-500" />
                  <h2 className="text-text-primary font-semibold text-xl">Friends</h2>
                  <span className="text-text-secondary text-sm">
                    ({friends.filter(f => f.friend.status !== 'OFFLINE').length} online)
                  </span>
                </div>
                <button
                  onClick={() => navigate('/friends')}
                  className="text-text-secondary hover:text-text-primary transition-colors"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>

              {friendsLoading ? (
                <div className="text-text-secondary text-center py-8">Loading friends...</div>
              ) : friends.length > 0 ? (
                <div className="space-y-2">
                  {friends.map((friendship) => (
                    <div
                      key={friendship.friendshipId}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-background-tertiary transition-colors cursor-pointer"
                      onClick={() => navigate(`/dms/${friendship.friend.id}`)}
                    >
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-semibold text-sm">
                          {getInitials(friendship.friend.username)}
                        </div>
                        <div className={`absolute bottom-0 right-0 w-3 h-3 ${getStatusColor(friendship.friend.status)} rounded-full border-2 border-background-secondary`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-text-primary font-medium">{friendship.friend.username}</div>
                        {friendship.friend.customStatus && (
                          <div className="text-text-secondary text-sm truncate">{friendship.friend.customStatus}</div>
                        )}
                      </div>
                      <MessageCircle className="w-4 h-4 text-text-secondary opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-text-muted mx-auto mb-3" />
                  <p className="text-text-secondary">No friends yet</p>
                  <p className="text-text-muted text-sm mt-1">Add friends to get started!</p>
                </div>
              )}
              </div>
            </div>

          {/* Right column - DMs and Activity */}
          <div className="col-span-7 space-y-6">
            {/* Recent DMs */}
            <div className="bg-background-secondary rounded-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-primary-500" />
                  <h2 className="text-text-primary font-semibold text-xl">Direct Messages</h2>
                </div>
                <button
                  onClick={() => navigate('/dms')}
                  className="text-text-secondary hover:text-text-primary transition-colors"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>

              {loading ? (
                <div className="text-text-secondary text-center py-8">Loading conversations...</div>
              ) : conversations.length > 0 ? (
                <div className="space-y-2">
                  {conversations.map((conv) => (
                    <div
                      key={conv.id}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-background-tertiary transition-colors cursor-pointer"
                      onClick={() => navigate(`/dms/${conv.otherUser.id}`)}
                    >
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-semibold text-sm">
                          {getInitials(conv.otherUser.username)}
                        </div>
                        {conv.unreadCount > 0 && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-error-500 rounded-full flex items-center justify-center text-xs text-white font-bold">
                            {conv.unreadCount}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-text-primary font-medium">{conv.otherUser.username}</div>
                        <div className="text-text-secondary text-sm">
                          {conv.lastMessageAt ? new Date(conv.lastMessageAt).toLocaleDateString() : 'No messages yet'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <MessageCircle className="w-12 h-12 text-text-muted mx-auto mb-3" />
                  <p className="text-text-secondary">No conversations yet</p>
                  <p className="text-text-muted text-sm mt-1">Start chatting with friends!</p>
                </div>
              )}
            </div>

            {/* Activity feed */}
            <div className="bg-background-secondary rounded-lg p-6">
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp className="w-5 h-5 text-primary-500" />
                <h2 className="text-text-primary font-semibold text-xl">Recent Activity</h2>
              </div>

              {activitiesLoading ? (
                <div className="text-text-secondary text-center py-8">Loading activity...</div>
              ) : activities.length > 0 ? (
                <div className="space-y-4">
                  {activities.map((activity) => (
                    <div key={activity.id} className="flex gap-3">
                      <div className="flex-shrink-0 mt-1">
                        <Circle className="w-2 h-2 text-primary-500 fill-current" />
                      </div>
                      <div className="flex-1">
                        <div className="text-text-primary">
                          <span className="font-semibold">{activity.username}</span>
                          {activity.type === 'message' && ' sent a message in '}
                          {activity.type === 'join' && ' joined '}
                          {activity.type === 'channel_create' && ' created a channel in '}
                          {activity.type === 'server_update' && ' updated '}
                          <span className="text-primary-500">{activity.serverName}</span>
                          {activity.channelName && (
                            <>
                              {' in '}
                              <span className="text-info-500">#{activity.channelName}</span>
                            </>
                          )}
                        </div>
                        {activity.content && (
                          <div className="text-text-secondary text-sm mt-1">{activity.content}</div>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <Clock className="w-3 h-3 text-text-muted" />
                          <span className="text-text-muted text-xs">{formatTimestamp(activity.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <TrendingUp className="w-12 h-12 text-text-muted mx-auto mb-3" />
                  <p className="text-text-secondary">No recent activity</p>
                  <p className="text-text-muted text-sm mt-1">Join servers to see activity!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
