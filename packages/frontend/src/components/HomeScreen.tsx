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
  ArrowRight
} from 'lucide-react';
import { dmsApi, DMConversation } from '../lib/dmsApi';
import { friendsApi, Friend as FriendType } from '../lib/api/friends';
import { feedApi, ActivityFeedItem } from '../lib/api/feed';
import { useAuthStore } from '../stores/authStore';
import { useUserProfileModalStore } from '../stores/userProfileModalStore';

export function HomeScreen() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { openProfile } = useUserProfileModalStore();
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
      setConversations(response.data.slice(0, 4));
    } catch (error) {
      console.error('Failed to load conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFriends = async () => {
    try {
      const friendsList = await friendsApi.getFriends();
      setFriends(friendsList.slice(0, 8));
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
    <div className="relative flex-1 overflow-hidden bg-background-primary">
      {/* Animated Gradient Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -left-1/4 w-[800px] h-[800px] rounded-full bg-gradient-to-br from-cyan-500/20 via-purple-500/20 to-pink-500/20 blur-3xl animate-float" />
        <div className="absolute -bottom-1/2 -right-1/4 w-[800px] h-[800px] rounded-full bg-gradient-to-tl from-blue-500/20 via-indigo-500/20 to-purple-500/20 blur-3xl animate-float-delayed" />
      </div>

      <div className="relative z-10 flex-1 overflow-y-auto h-full">
        <div className="max-w-6xl mx-auto p-6">
          {/* Welcome header */}
          <div className="mb-8 animate-fade-in">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
              Welcome back, {user?.username}
            </h1>
            <p className="text-text-secondary text-lg">
              Your home for friends, messages, and communities
            </p>
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            <button
              onClick={() => navigate('/friends')}
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-background-secondary/80 to-background-tertiary/80 backdrop-blur-xl border border-border-primary/50 p-6 hover:scale-105 hover:border-cyan-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20 text-left"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 to-cyan-500/0 group-hover:from-cyan-500/10 group-hover:to-transparent transition-all duration-300" />
              <div className="relative flex items-center gap-4">
                <div className="p-3 rounded-xl bg-cyan-500/20 text-cyan-400 group-hover:scale-110 transition-transform duration-300">
                  <UserPlus className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-text-primary font-semibold text-lg mb-1">Add Friend</h3>
                  <p className="text-text-secondary text-sm">Expand your network</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => navigate('/servers/create')}
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-background-secondary/80 to-background-tertiary/80 backdrop-blur-xl border border-border-primary/50 p-6 hover:scale-105 hover:border-purple-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20 text-left"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 to-purple-500/0 group-hover:from-purple-500/10 group-hover:to-transparent transition-all duration-300" />
              <div className="relative flex items-center gap-4">
                <div className="p-3 rounded-xl bg-purple-500/20 text-purple-400 group-hover:scale-110 transition-transform duration-300">
                  <Plus className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-text-primary font-semibold text-lg mb-1">Create Server</h3>
                  <p className="text-text-secondary text-sm">Start your community</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => navigate('/discovery')}
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-background-secondary/80 to-background-tertiary/80 backdrop-blur-xl border border-border-primary/50 p-6 hover:scale-105 hover:border-pink-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-pink-500/20 text-left"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/0 to-pink-500/0 group-hover:from-pink-500/10 group-hover:to-transparent transition-all duration-300" />
              <div className="relative flex items-center gap-4">
                <div className="p-3 rounded-xl bg-pink-500/20 text-pink-400 group-hover:scale-110 transition-transform duration-300">
                  <Compass className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-text-primary font-semibold text-lg mb-1">Explore</h3>
                  <p className="text-text-secondary text-sm">Discover communities</p>
                </div>
              </div>
            </button>
          </div>

          {/* Main content grid */}
          <div className="grid grid-cols-12 gap-6">
            {/* Friends list */}
            <div className="col-span-12 lg:col-span-5 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
              <div className="rounded-2xl bg-gradient-to-br from-background-secondary/80 to-background-tertiary/80 backdrop-blur-xl border border-border-primary/50 p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-cyan-400" />
                    <h2 className="text-text-primary font-bold text-xl">Friends</h2>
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
                    {friends.map((friendship, index) => (
                      <div
                        key={friendship.friendshipId}
                        className="group flex items-center gap-3 p-3 rounded-xl hover:bg-background-hover/50 transition-all duration-200 animate-fade-in"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div
                          className="relative cursor-pointer"
                          onClick={() => openProfile(friendship.friend.id)}
                        >
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center text-white font-semibold text-sm">
                            {getInitials(friendship.friend.username)}
                          </div>
                          <div className={`absolute bottom-0 right-0 w-3 h-3 ${getStatusColor(friendship.friend.status)} rounded-full border-2 border-background-primary ${friendship.friend.status === 'ONLINE' ? 'animate-pulse' : ''}`} />
                        </div>
                        <div className="flex-1 min-w-0 cursor-pointer" onClick={() => navigate(`/dms/${friendship.friend.id}`)}>
                          <div className="text-text-primary font-medium hover:underline">{friendship.friend.username}</div>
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
            <div className="col-span-12 lg:col-span-7 space-y-6">
              {/* Recent DMs */}
              <div className="animate-fade-in-up" style={{ animationDelay: '300ms' }}>
                <div className="rounded-2xl bg-gradient-to-br from-background-secondary/80 to-background-tertiary/80 backdrop-blur-xl border border-border-primary/50 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <MessageCircle className="w-5 h-5 text-purple-400" />
                      <h2 className="text-text-primary font-bold text-xl">Direct Messages</h2>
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
                    <div className="space-y-3">
                      {conversations.map((conv, index) => (
                        <div
                          key={conv.id}
                          className="group flex items-center gap-3 p-4 rounded-xl hover:bg-background-hover/50 transition-all duration-200 animate-fade-in"
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <div
                            className="relative cursor-pointer"
                            onClick={() => openProfile(conv.otherUser.id)}
                          >
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                              {getInitials(conv.otherUser.username)}
                            </div>
                            {conv.unreadCount > 0 && (
                              <div className="absolute -top-1 -right-1 w-5 h-5 bg-error-500 rounded-full flex items-center justify-center text-xs text-white font-bold animate-pulse">
                                {conv.unreadCount}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0 cursor-pointer" onClick={() => navigate(`/dms/${conv.otherUser.id}`)}>
                            <div className="text-text-primary font-semibold hover:underline">{conv.otherUser.username}</div>
                            <div className="text-text-secondary text-sm flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {conv.lastMessageAt ? new Date(conv.lastMessageAt).toLocaleDateString() : 'No messages yet'}
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-text-secondary opacity-0 group-hover:opacity-100 transition-opacity" />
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
              </div>

              {/* Activity feed */}
              <div className="animate-fade-in-up" style={{ animationDelay: '400ms' }}>
                <div className="rounded-2xl bg-gradient-to-br from-background-secondary/80 to-background-tertiary/80 backdrop-blur-xl border border-border-primary/50 p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <TrendingUp className="w-5 h-5 text-pink-400" />
                    <h2 className="text-text-primary font-bold text-xl">Recent Activity</h2>
                  </div>

                  {activitiesLoading ? (
                    <div className="text-text-secondary text-center py-8">Loading activity...</div>
                  ) : activities.length > 0 ? (
                    <div className="space-y-4">
                      {activities.map((activity, index) => (
                        <div key={activity.id} className="flex gap-3 p-3 rounded-xl hover:bg-background-hover/50 transition-all duration-200 cursor-pointer animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                          <div className="flex-shrink-0 mt-1">
                            <div className="p-2 rounded-lg bg-background-hover">
                              {activity.type === 'message' && <Sparkles className="w-4 h-4 text-cyan-400" />}
                              {activity.type === 'join' && <Users className="w-4 h-4 text-purple-400" />}
                              {activity.type === 'channel_create' && <Plus className="w-4 h-4 text-pink-400" />}
                              {activity.type === 'server_update' && <TrendingUp className="w-4 h-4 text-blue-400" />}
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="text-text-primary text-sm">
                              <span className="font-semibold">{activity.username}</span>
                              {activity.type === 'message' && ' sent a message in '}
                              {activity.type === 'join' && ' joined '}
                              {activity.type === 'channel_create' && ' created a channel in '}
                              {activity.type === 'server_update' && ' updated '}
                              <span className="text-primary-500 font-medium">{activity.serverName}</span>
                              {activity.channelName && (
                                <>
                                  {' in '}
                                  <span className="text-cyan-400 font-medium">#{activity.channelName}</span>
                                </>
                              )}
                            </div>
                            {activity.content && (
                              <div className="text-text-secondary text-sm mt-1 line-clamp-2">{activity.content}</div>
                            )}
                            <div className="flex items-center gap-2 mt-2">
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
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(30px, -30px) rotate(5deg); }
          66% { transform: translate(-20px, 20px) rotate(-5deg); }
        }

        @keyframes float-delayed {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(-30px, 30px) rotate(-5deg); }
          66% { transform: translate(20px, -20px) rotate(5deg); }
        }

        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-float {
          animation: float 20s ease-in-out infinite;
        }

        .animate-float-delayed {
          animation: float-delayed 25s ease-in-out infinite;
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
