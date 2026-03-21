import { useState, useEffect } from 'react';
import { useServerStore } from '../stores/serverStore';
import { CreateServerModal } from '../components';

export function ServerListWithActions() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { servers, currentServer, setCurrentServer, fetchServers, isLoading } = useServerStore();

  useEffect(() => {
    fetchServers();
  }, [fetchServers]);

  const handleCreateServer = () => {
    setShowCreateModal(true);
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
    </>
  );
}
