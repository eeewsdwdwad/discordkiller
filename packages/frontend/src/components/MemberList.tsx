import { useEffect, useState } from 'react';
import { useServerStore } from '../stores/serverStore';
import { UserAvatar, Badge } from '../components';
import { useUserProfileModalStore } from '../stores/userProfileModalStore';

interface MemberListProps {
  serverId: string;
}

interface Member {
  id: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER';
  joinedAt: Date;
  user: {
    id: string;
    username: string;
    avatar?: string;
    status: string;
  };
}

export function MemberList({ serverId }: MemberListProps) {
  const { getServerMembers, removeMember } = useServerStore();
  const { openProfile } = useUserProfileModalStore();
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadMembers();
  }, [serverId]);

  const loadMembers = async () => {
    setIsLoading(true);
    try {
      const data = await getServerMembers(serverId);
      setMembers(data);
    } catch (error) {
      console.error('Failed to load members:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKick = async (userId: string) => {
    if (!confirm('Are you sure you want to remove this member?')) return;

    try {
      await removeMember(serverId, userId);
      setMembers(members.filter(m => m.user.id !== userId));
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to remove member');
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'OWNER': return 'error';
      case 'ADMIN': return 'warning';
      default: return 'info';
    }
  };

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-700 rounded-full" />
              <div className="flex-1 h-4 bg-gray-700 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-2">
      <h2 className="text-sm font-semibold text-gray-400 uppercase mb-3">
        Members — {members.length}
      </h2>
      <nav aria-label="Server members">
        <ul className="space-y-2" role="list">
          {members.map((member) => (
            <li
              key={member.id}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-700/50 transition-colors"
            >
              <UserAvatar
                username={member.user.username}
                avatar={member.user.avatar}
                status={member.user.status as any}
                size="sm"
                showStatus
                onClick={() => openProfile(member.user.id, serverId)}
                userId={member.user.id}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="text-white font-medium truncate cursor-pointer hover:underline"
                    onClick={() => openProfile(member.user.id, serverId)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openProfile(member.user.id, serverId);
                      }
                    }}
                  >
                    {member.user.username}
                  </span>
                  <Badge variant={getRoleBadgeVariant(member.role)} size="sm">
                    {member.role}
                  </Badge>
                </div>
              </div>
              {member.role !== 'OWNER' && (
                <div className="flex gap-1">
                  <button
                    onClick={() => handleKick(member.user.id)}
                    className="px-2 py-1 text-xs text-red-400 hover:bg-red-500/10 rounded transition-colors"
                    aria-label={`Remove ${member.user.username} from server`}
                  >
                    Kick
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
