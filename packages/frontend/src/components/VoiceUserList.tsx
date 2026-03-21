import { VoiceUser } from '../lib/webrtc';
import { useUserProfileModalStore } from '../stores/userProfileModalStore';

interface VoiceUserListProps {
  users: VoiceUser[];
  currentUserId: string;
}

export default function VoiceUserList({ users, currentUserId }: VoiceUserListProps) {
  const { openProfile } = useUserProfileModalStore();
  return (
    <div className="space-y-2">
      <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
        In Voice — {users.length}
      </div>
      <div className="space-y-1">
        {users.map(user => (
          <div
            key={user.userId}
            className="flex items-center gap-3 p-2 rounded hover:bg-gray-700/50 transition-colors"
          >
            {/* Avatar */}
            <div
              className="relative cursor-pointer"
              onClick={() => openProfile(user.userId)}
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-8 h-8 rounded-full"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                  {user.username.charAt(0).toUpperCase()}
                </div>
              )}

              {/* Speaking indicator */}
              {user.speaking && !user.muted && (
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-800 animate-pulse" />
              )}
            </div>

            {/* Username */}
            <div className="flex-1 min-w-0">
              <div
                className="text-sm font-medium text-white truncate cursor-pointer hover:underline"
                onClick={() => openProfile(user.userId)}
              >
                {user.username}
                {user.userId === currentUserId && (
                  <span className="text-gray-400 ml-1">(You)</span>
                )}
              </div>
            </div>

            {/* Status icons */}
            <div className="flex items-center gap-1">
              {user.videoEnabled && (
                <div className="text-blue-400" title="Video enabled">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                  </svg>
                </div>
              )}

              {user.screenSharing && (
                <div className="text-green-400" title="Screen sharing">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-2.22l.123.489.804.804A1 1 0 0113 18H7a1 1 0 01-.707-1.707l.804-.804L7.22 15H5a2 2 0 01-2-2V5zm5.771 7H5V5h10v7H8.771z" clipRule="evenodd" />
                  </svg>
                </div>
              )}

              {user.deafened ? (
                <div className="text-red-400" title="Deafened">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              ) : user.muted ? (
                <div className="text-red-400" title="Muted">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.367 8.368zm1.414-1.414L6.524 5.11a6 6 0 018.367 8.367zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" />
                  </svg>
                </div>
              ) : (
                <div className="text-green-400" title="Unmuted">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
          </div>
        ))}

        {users.length === 0 && (
          <div className="text-sm text-gray-400 text-center py-4">
            No one in voice channel
          </div>
        )}
      </div>
    </div>
  );
}
