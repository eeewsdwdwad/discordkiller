import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageCircle,
  UserPlus,
  UserMinus,
  Ban,
  StickyNote,
  MoreVertical,
  Copy,
  Flag,
  Shield
} from 'lucide-react';
import Modal from './Modal';
import { UserAvatar } from './UserAvatar';
import { UserNoteEditor } from './UserNoteEditor';
import { useUserProfileModalStore } from '../stores/userProfileModalStore';
import { useAuthStore } from '../stores/authStore';
import { userProfileApi, UserProfileData } from '../lib/api/userProfile';
import { sendFriendRequest, blockUser, unblockUser } from '../lib/friends-api';
import { UserStatus } from '@nexus/shared';

export const UserProfileModal: React.FC = () => {
  const { isOpen, userId, serverId, closeProfile } = useUserProfileModalStore();
  const { user: currentUser } = useAuthStore();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (isOpen && userId) {
      loadProfile();
    } else {
      // Reset state when modal closes
      setProfileData(null);
      setError(null);
      setShowNoteEditor(false);
      setShowMoreMenu(false);
    }
  }, [isOpen, userId, serverId]);

  const loadProfile = async () => {
    if (!userId) return;

    setLoading(true);
    setError(null);

    try {
      const data = await userProfileApi.getUserProfile(userId, serverId || undefined);
      setProfileData(data);
    } catch (err: any) {
      console.error('Failed to load user profile:', err);
      setError(err.response?.data?.error || 'Failed to load user profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = () => {
    if (!userId) return;
    closeProfile();
    navigate(`/dms/${userId}`);
  };

  const handleAddFriend = async () => {
    if (!userId || actionLoading) return;

    setActionLoading(true);
    try {
      await sendFriendRequest(userId);
      // Reload profile to update friendship status
      await loadProfile();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to send friend request');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveFriend = async () => {
    if (!userId || !profileData || actionLoading) return;

    if (!confirm(`Remove ${profileData.username} from friends?`)) return;

    setActionLoading(true);
    try {
      // We need the friendship ID - for now we'll need to fetch it or handle differently
      // This is a simplified version
      await loadProfile();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to remove friend');
    } finally {
      setActionLoading(false);
    }
  };

  const handleBlockUser = async () => {
    if (!userId || !profileData || actionLoading) return;

    if (!confirm(`Block ${profileData.username}? You won't see messages from this user.`)) return;

    setActionLoading(true);
    try {
      await blockUser(userId);
      await loadProfile();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to block user');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnblockUser = async () => {
    if (!userId || !profileData || actionLoading) return;

    setActionLoading(true);
    try {
      await unblockUser(userId);
      await loadProfile();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to unblock user');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCopyId = () => {
    if (userId) {
      navigator.clipboard.writeText(userId);
      alert('User ID copied to clipboard');
    }
  };

  const formatMemberSince = (date?: string) => {
    if (!date) return 'Unknown';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const isOwnProfile = currentUser?.id === userId;
  const isBlocked = profileData?.friendshipStatus === 'blocked';
  const isFriend = profileData?.friendshipStatus === 'friends';
  const isPendingSent = profileData?.friendshipStatus === 'pending_sent';
  const isPendingReceived = profileData?.friendshipStatus === 'pending_received';

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeProfile}
      size="md"
      className="overflow-visible"
    >
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500" />
        </div>
      ) : error ? (
        <div className="p-6 text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={loadProfile}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            Retry
          </button>
        </div>
      ) : profileData ? (
        <div className="space-y-6">
          {/* Header with Avatar and Basic Info */}
          <div className="relative">
            {/* Banner placeholder */}
            <div className="h-24 bg-gradient-to-r from-primary-500 to-purple-600 rounded-t-xl" />

            <div className="px-6 pb-4">
              <div className="flex items-end gap-4 -mt-12">
                <div className="relative">
                  <UserAvatar
                    username={profileData.username}
                    avatar={profileData.avatar}
                    status={profileData.status as UserStatus}
                    size="xl"
                    showStatus
                  />
                </div>

                <div className="flex-1 mt-4">
                  <h2 className="text-2xl font-bold text-text-primary">
                    {profileData.username}
                  </h2>
                  {profileData.customStatus && (
                    <p className="text-sm text-text-muted mt-1">
                      {profileData.customStatus}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Bio Section */}
          {profileData.bio && (
            <div className="px-6">
              <h3 className="text-sm font-semibold text-text-secondary uppercase mb-2">
                About Me
              </h3>
              <p className="text-text-primary whitespace-pre-wrap">
                {profileData.bio}
              </p>
            </div>
          )}

          {/* Info Section */}
          <div className="px-6 space-y-3">
            <h3 className="text-sm font-semibold text-text-secondary uppercase mb-2">
              Info
            </h3>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-text-muted">Member Since</span>
                <span className="text-text-primary">
                  {formatMemberSince(profileData.memberSince || profileData.createdAt?.toString())}
                </span>
              </div>

              {profileData.mutualServers !== undefined && profileData.mutualServers > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">Mutual Servers</span>
                  <span className="text-text-primary">{profileData.mutualServers}</span>
                </div>
              )}

              {profileData.mutualFriends !== undefined && profileData.mutualFriends > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">Mutual Friends</span>
                  <span className="text-text-primary">{profileData.mutualFriends}</span>
                </div>
              )}
            </div>

            {/* Roles (if in server context) */}
            {profileData.roles && profileData.roles.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold text-text-secondary uppercase mb-2">
                  Roles
                </h4>
                <div className="flex flex-wrap gap-2">
                  {profileData.roles.map((role) => (
                    <span
                      key={role.id}
                      className="px-2 py-1 text-xs rounded"
                      style={{
                        backgroundColor: role.color ? `${role.color}20` : '#4B5563',
                        color: role.color || '#9CA3AF',
                      }}
                    >
                      {role.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          {!isOwnProfile && (
            <div className="px-6 pb-2">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleSendMessage}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                  aria-label="Send message"
                >
                  <MessageCircle className="w-4 h-4" />
                  Message
                </button>

                {!isBlocked && !isFriend && !isPendingSent && !isPendingReceived && (
                  <button
                    onClick={handleAddFriend}
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                    aria-label="Add friend"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add Friend
                  </button>
                )}

                {isPendingSent && (
                  <button
                    disabled
                    className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg opacity-50 cursor-not-allowed"
                  >
                    <UserPlus className="w-4 h-4" />
                    Request Sent
                  </button>
                )}

                {isFriend && (
                  <button
                    onClick={handleRemoveFriend}
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50"
                    aria-label="Remove friend"
                  >
                    <UserMinus className="w-4 h-4" />
                    Remove Friend
                  </button>
                )}

                {!isBlocked ? (
                  <button
                    onClick={handleBlockUser}
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                    aria-label="Block user"
                  >
                    <Ban className="w-4 h-4" />
                    Block
                  </button>
                ) : (
                  <button
                    onClick={handleUnblockUser}
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50"
                    aria-label="Unblock user"
                  >
                    <Shield className="w-4 h-4" />
                    Unblock
                  </button>
                )}

                <button
                  onClick={() => setShowNoteEditor(!showNoteEditor)}
                  className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
                  aria-label="Add note"
                >
                  <StickyNote className="w-4 h-4" />
                  Note
                </button>

                <div className="relative">
                  <button
                    onClick={() => setShowMoreMenu(!showMoreMenu)}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    aria-label="More options"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {showMoreMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-background-secondary border border-border-primary rounded-lg shadow-xl py-1 z-10">
                      <button
                        onClick={handleCopyId}
                        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-text-primary hover:bg-background-tertiary transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                        Copy User ID
                      </button>
                      <button
                        onClick={() => {
                          alert('Report feature coming soon');
                          setShowMoreMenu(false);
                        }}
                        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-500 hover:bg-background-tertiary transition-colors"
                      >
                        <Flag className="w-4 h-4" />
                        Report User
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Note Editor Section */}
          {showNoteEditor && !isOwnProfile && (
            <div className="border-t border-border-secondary">
              <UserNoteEditor
                targetUserId={userId!}
                targetUsername={profileData.username}
                onClose={() => setShowNoteEditor(false)}
              />
            </div>
          )}
        </div>
      ) : null}
    </Modal>
  );
};
