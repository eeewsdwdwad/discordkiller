import { useState } from 'react';
import { UserProfile } from '@nexus/shared';
import { UserAvatar } from './UserAvatar';
import { Badge } from './Badge';
import { UserNoteEditor } from './UserNoteEditor';
import { StickyNote } from 'lucide-react';

interface UserProfileProps {
  user: UserProfile;
  showEmail?: boolean;
  email?: string;
  currentUserId?: string;
}

export function UserProfileDisplay({ user, showEmail, email, currentUserId }: UserProfileProps) {
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const canAddNote = currentUserId && currentUserId !== user.id;

  return (
    <div className="bg-gray-800 rounded-lg p-6 space-y-4">
      <div className="flex items-start gap-4">
        <UserAvatar
          username={user.username}
          avatar={user.avatar}
          status={user.status}
          size="xl"
          showStatus
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-white truncate">{user.username}</h2>
            {canAddNote && (
              <button
                onClick={() => setShowNoteEditor(!showNoteEditor)}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors"
                title="Add note"
              >
                <StickyNote className="w-5 h-5" />
              </button>
            )}
          </div>
          {showEmail && email && (
            <p className="text-sm text-gray-400 mt-1">{email}</p>
          )}
          {user.customStatus && (
            <div className="mt-2">
              <Badge variant="secondary">{user.customStatus}</Badge>
            </div>
          )}
        </div>
      </div>

      {user.bio && (
        <div className="pt-4 border-t border-gray-700">
          <h3 className="text-sm font-semibold text-gray-400 uppercase mb-2">About Me</h3>
          <p className="text-gray-300 whitespace-pre-wrap">{user.bio}</p>
        </div>
      )}

      {canAddNote && showNoteEditor && (
        <div className="pt-4 border-t border-gray-700">
          <UserNoteEditor
            targetUserId={user.id}
            targetUsername={user.username}
            onClose={() => setShowNoteEditor(false)}
          />
        </div>
      )}
    </div>
  );
}
