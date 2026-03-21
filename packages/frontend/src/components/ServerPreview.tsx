import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useServerStore } from '../stores/serverStore';
import api from '../lib/api';

interface ServerPreviewProps {
  server: {
    id: string;
    serverId: string;
    description: string;
    category: string;
    tags: string[];
    memberCount: number;
    verified: boolean;
    featured: boolean;
    banner?: string;
    server: {
      id: string;
      name: string;
      icon?: string;
      createdAt: string;
      _count?: {
        members: number;
        channels: number;
      };
    };
    onlineCount?: number;
  };
  onClose?: () => void;
}

export function ServerPreview({ server, onClose }: ServerPreviewProps) {
  const [isJoining, setIsJoining] = useState(false);
  const navigate = useNavigate();
  const { fetchServers } = useServerStore();

  const handleJoin = async () => {
    setIsJoining(true);
    try {
      // Create an invite and join
      const inviteResponse = await api.post(`/servers/${server.serverId}/invites`, {
        maxUses: 1,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });

      const invite = inviteResponse.data;
      await api.post(`/servers/join/${invite.code}`);

      await fetchServers();
      navigate(`/servers/${server.serverId}`);
      onClose?.();
    } catch (error: any) {
      console.error('Failed to join server:', error);
      alert(error.response?.data?.error || 'Failed to join server');
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="bg-background-secondary rounded-lg overflow-hidden">
      {server.banner && (
        <div className="h-32 bg-cover bg-center" style={{ backgroundImage: `url(${server.banner})` }} />
      )}

      <div className="p-6">
        <div className="flex items-start gap-4 mb-4">
          {server.server.icon ? (
            <img
              src={server.server.icon}
              alt={server.server.name}
              className="w-16 h-16 rounded-full"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-primary-500 flex items-center justify-center text-2xl font-bold text-white">
              {server.server.name[0].toUpperCase()}
            </div>
          )}

          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-2xl font-bold text-text-primary">{server.server.name}</h2>
              {server.verified && (
                <span className="text-primary-500" title="Verified">
                  ✓
                </span>
              )}
              {server.featured && (
                <span className="px-2 py-1 bg-primary-500 text-white text-xs rounded">
                  Featured
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 text-sm text-text-secondary">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                {server.onlineCount || 0} online
              </span>
              <span>{server.memberCount} members</span>
              {server.server._count && (
                <span>{server.server._count.channels} channels</span>
              )}
            </div>
          </div>
        </div>

        <p className="text-text-primary mb-4">{server.description}</p>

        <div className="flex flex-wrap gap-2 mb-4">
          <span className="px-3 py-1 bg-primary-500/20 text-primary-400 rounded-full text-sm">
            {server.category}
          </span>
          {server.tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 bg-background-tertiary text-text-secondary rounded-full text-sm"
            >
              {tag}
            </span>
          ))}
        </div>

        <button
          onClick={handleJoin}
          disabled={isJoining}
          className="w-full py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isJoining ? 'Joining...' : 'Join Server'}
        </button>
      </div>
    </div>
  );
}
