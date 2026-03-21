import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useServerStore } from '../stores/serverStore';
import { useAuthStore } from '../stores/authStore';
import { CreateServerModal, ServerSubmissionModal } from '../components';
import { ContextMenu } from './ContextMenu';

export function ServerListWithActions() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSubmissionModal, setShowSubmissionModal] = useState(false);
  const [selectedServerForSubmission, setSelectedServerForSubmission] = useState<{ id: string; name: string } | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    serverId: string;
    serverName: string;
    isOwner: boolean;
  } | null>(null);
  const { servers, currentServer, setCurrentServer, fetchServers, deleteServer, isLoading } = useServerStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchServers();
  }, [fetchServers]);

  const handleCreateServer = () => {
    setShowCreateModal(true);
  };

  const handleContextMenu = (e: React.MouseEvent, serverId: string, serverName: string, isOwner: boolean) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      serverId,
      serverName,
      isOwner,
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
      <nav className="w-20 bg-gray-900 flex flex-col items-center py-3 space-y-2 overflow-y-auto" aria-label="Server navigation">
        {/* Home Button */}
        <button
          onClick={() => setCurrentServer(null)}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all hover:rounded-2xl ${
            !currentServer
              ? 'bg-indigo-600 rounded-2xl'
              : 'bg-gray-700 hover:bg-indigo-500'
          }`}
          aria-label="Home"
          aria-current={!currentServer ? 'page' : undefined}
        >
          <span className="text-white font-semibold text-xl" aria-hidden="true">🏠</span>
        </button>

        <div className="w-8 h-0.5 bg-gray-700 rounded-full" role="separator" aria-hidden="true" />

        {/* Server List */}
        {servers.map((server) => (
          <button
            key={server.id}
            onClick={() => setCurrentServer(server)}
            onContextMenu={(e) => handleContextMenu(e, server.id, server.name, server.ownerId === user?.id)}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all hover:rounded-2xl ${
              currentServer?.id === server.id
                ? 'bg-indigo-600 rounded-2xl'
                : 'bg-gray-700 hover:bg-indigo-500'
            }`}
            aria-label={server.name}
            aria-current={currentServer?.id === server.id ? 'page' : undefined}
          >
            {server.icon ? (
              <img
                src={server.icon}
                alt=""
                className="w-full h-full rounded-full object-cover"
                aria-hidden="true"
              />
            ) : (
              <span className="text-white font-semibold text-lg" aria-hidden="true">
                {server.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </button>
        ))}

        {/* Add Server Button */}
        <button
          onClick={handleCreateServer}
          className="w-12 h-12 rounded-full bg-gray-700 hover:bg-green-600 hover:rounded-2xl flex items-center justify-center transition-all"
          aria-label="Add a server"
        >
          <span className="text-white text-2xl" aria-hidden="true">+</span>
        </button>

        <div className="w-8 h-0.5 bg-gray-700 rounded-full" role="separator" aria-hidden="true" />

        {/* Discover Servers Button */}
        <button
          onClick={() => navigate('/discovery')}
          className="w-12 h-12 rounded-full bg-gray-700 hover:bg-purple-600 hover:rounded-2xl flex items-center justify-center transition-all"
          aria-label="Discover servers"
        >
          <span className="text-xl" aria-hidden="true">🔍</span>
        </button>
      </nav>

      <CreateServerModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />

      {selectedServerForSubmission && (
        <ServerSubmissionModal
          isOpen={showSubmissionModal}
          onClose={() => {
            setShowSubmissionModal(false);
            setSelectedServerForSubmission(null);
          }}
          serverId={selectedServerForSubmission.id}
          serverName={selectedServerForSubmission.name}
        />
      )}

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          items={[
            {
              label: 'Copy Server ID',
              icon: '🆔',
              onClick: () => {
                copyServerId(contextMenu.serverId);
                setContextMenu(null);
              },
            },
            ...(contextMenu.isOwner ? [
              { separator: true } as any,
              {
                label: 'Submit to Discovery',
                icon: '🌐',
                onClick: () => {
                  setSelectedServerForSubmission({ id: contextMenu.serverId, name: contextMenu.serverName });
                  setShowSubmissionModal(true);
                  setContextMenu(null);
                },
              },
            ] : []),
            { separator: true } as any,
            ...(contextMenu.isOwner ? [
              {
                label: 'Delete Server',
                icon: '🗑️',
                danger: true,
                onClick: () => handleDeleteServer(contextMenu.serverId),
              },
            ] : [
              {
                label: 'Leave Server',
                icon: '🚪',
                danger: true,
                onClick: () => handleDeleteServer(contextMenu.serverId),
              },
            ]),
          ]}
        />
      )}
    </>
  );
}
