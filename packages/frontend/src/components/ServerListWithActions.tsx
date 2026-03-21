import { useState, useEffect } from 'react';
import { useServerStore } from '../stores/serverStore';
import { useAuthStore } from '../stores/authStore';
import { CreateServerModal } from '../components';
import { ContextMenu } from './ContextMenu';

export function ServerListWithActions() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    serverId: string;
    serverName: string;
  } | null>(null);
  const { servers, currentServer, setCurrentServer, fetchServers, deleteServer, isLoading } = useServerStore();
  const { user } = useAuthStore();

  useEffect(() => {
    fetchServers();
  }, [fetchServers]);

  const handleCreateServer = () => {
    setShowCreateModal(true);
  };

  const handleContextMenu = (e: React.MouseEvent, serverId: string, serverName: string) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      serverId,
      serverName,
    });
  };

  const copyServerId = (serverId: string) => {
    navigator.clipboard.writeText(serverId);
  };

  const handleDeleteServer = async (serverId: string) => {
    if (!confirm(`Are you sure you want to delete "${contextMenu?.serverName}"?`)) return;

    try {
      await deleteServer(serverId);
      setContextMenu(null);
    } catch (error) {
      console.error('Failed to delete server:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="w-20 bg-gray-900 flex flex-col items-center py-3 space-y-2">
        <div className="w-12 h-12 bg-gray-700 rounded-full animate-pulse" />
      </div>
    );
  }

  return (
    <>
      <div className="w-20 bg-gray-900 flex flex-col items-center py-3 space-y-2 overflow-y-auto">
        {/* Home Button */}
        <button
          onClick={() => setCurrentServer(null)}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all hover:rounded-2xl ${
            !currentServer
              ? 'bg-indigo-600 rounded-2xl'
              : 'bg-gray-700 hover:bg-indigo-500'
          }`}
          title="Home"
        >
          <span className="text-white font-semibold text-xl">🏠</span>
        </button>

        <div className="w-8 h-0.5 bg-gray-700 rounded-full" />

        {/* Server List */}
        {servers.map((server) => (
          <button
            key={server.id}
            onClick={() => setCurrentServer(server)}
            onContextMenu={(e) => handleContextMenu(e, server.id, server.name)}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all hover:rounded-2xl ${
              currentServer?.id === server.id
                ? 'bg-indigo-600 rounded-2xl'
                : 'bg-gray-700 hover:bg-indigo-500'
            }`}
            title={server.name}
          >
            {server.icon ? (
              <img
                src={server.icon}
                alt={server.name}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className="text-white font-semibold text-lg">
                {server.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </button>
        ))}

        {/* Add Server Button */}
        <button
          onClick={handleCreateServer}
          className="w-12 h-12 rounded-full bg-gray-700 hover:bg-green-600 hover:rounded-2xl flex items-center justify-center transition-all"
          title="Add a Server"
        >
          <span className="text-white text-2xl">+</span>
        </button>
      </div>

      <CreateServerModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          items={[
            {
              label: 'Invite People',
              icon: '👥',
              onClick: () => setContextMenu(null),
            },
            {
              label: 'Server Settings',
              icon: '⚙️',
              onClick: () => setContextMenu(null),
            },
            {
              label: 'Create Channel',
              icon: '➕',
              onClick: () => {
                setContextMenu(null);
                setShowCreateModal(true);
              },
            },
            { separator: true } as any,
            {
              label: 'Notification Settings',
              icon: '🔔',
              onClick: () => setContextMenu(null),
            },
            {
              label: 'Privacy Settings',
              icon: '🔒',
              onClick: () => setContextMenu(null),
            },
            { separator: true } as any,
            {
              label: 'Copy Server ID',
              icon: '🆔',
              onClick: () => copyServerId(contextMenu.serverId),
            },
            { separator: true } as any,
            {
              label: 'Leave Server',
              icon: '🚪',
              danger: true,
              onClick: () => handleDeleteServer(contextMenu.serverId),
            },
          ]}
        />
      )}
    </>
  );
}
