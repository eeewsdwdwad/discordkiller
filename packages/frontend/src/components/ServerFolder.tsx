import { useState } from 'react';
import { ChevronDown, ChevronRight, FolderOpen, MoreVertical, Trash2, Edit2 } from 'lucide-react';
import { useFolderStore } from '../stores/folderStore';
import { useServerStore } from '../stores/serverStore';

interface ServerFolderProps {
  folder: {
    id: string;
    name: string;
    color: string;
    collapsed: boolean;
    serverIds: string[];
  };
}

export function ServerFolder({ folder }: ServerFolderProps) {
  const [showMenu, setShowMenu] = useState(false);
  const { toggleFolderCollapse, deleteFolder } = useFolderStore();
  const { servers, currentServer, setCurrentServer } = useServerStore();

  const folderServers = servers.filter((s) => folder.serverIds.includes(s.id));

  const handleToggle = () => {
    toggleFolderCollapse(folder.id);
  };

  const handleDelete = async () => {
    if (confirm(`Delete folder "${folder.name}"?`)) {
      await deleteFolder(folder.id);
    }
    setShowMenu(false);
  };

  return (
    <div className="mb-2">
      <div
        className="flex items-center justify-between px-2 py-1 hover:bg-gray-800 rounded cursor-pointer group"
        onContextMenu={(e) => {
          e.preventDefault();
          setShowMenu(!showMenu);
        }}
      >
        <div className="flex items-center flex-1" onClick={handleToggle}>
          {folder.collapsed ? (
            <ChevronRight className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-400" />
          )}
          <FolderOpen className="w-4 h-4 ml-2 text-gray-400" style={{ color: folder.color }} />
          <span className="ml-2 text-sm font-medium text-gray-300">{folder.name}</span>
          <span className="ml-2 text-xs text-gray-500">({folderServers.length})</span>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
          }}
          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-700 rounded"
        >
          <MoreVertical className="w-4 h-4 text-gray-400" />
        </button>
      </div>

      {showMenu && (
        <div className="absolute right-2 mt-1 bg-gray-800 rounded shadow-lg py-1 z-10">
          <button
            onClick={handleDelete}
            className="flex items-center w-full px-4 py-2 text-sm text-red-400 hover:bg-gray-700"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Folder
          </button>
        </div>
      )}

      {!folder.collapsed && (
        <div className="ml-6 mt-1 space-y-1">
          {folderServers.map((server) => (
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
        </div>
      )}
    </div>
  );
}
