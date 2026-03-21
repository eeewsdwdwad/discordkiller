import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChannelStore } from '../stores/channelStore';
import { useVoiceStore } from '../stores/voiceStore';
import { CreateChannelModal } from './CreateChannelModal';
import { ContextMenu } from './ContextMenu';
import { Calendar } from 'lucide-react';

interface ChannelListProps {
  serverId: string;
}

export function ChannelList({ serverId }: ChannelListProps) {
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    channelId: string;
    channelName: string;
  } | null>(null);
  const { channels, currentChannel, setCurrentChannel, fetchChannels, deleteChannel, isLoading } = useChannelStore();
  const { currentVoiceChannel, joinVoiceChannel } = useVoiceStore();

  useEffect(() => {
    if (serverId) {
      fetchChannels(serverId);
    }
  }, [serverId, fetchChannels]);

  const textChannels = channels.filter(c => c.type === 'TEXT');
  const voiceChannels = channels.filter(c => c.type === 'VOICE');

  const handleContextMenu = (e: React.MouseEvent, channelId: string, channelName: string) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      channelId,
      channelName,
    });
  };

  const copyChannelId = (channelId: string) => {
    navigator.clipboard.writeText(channelId);
  };

  const handleDeleteChannel = async (channelId: string) => {
    if (!confirm(`Are you sure you want to delete #${contextMenu?.channelName}?`)) return;

    try {
      await deleteChannel(channelId);
      setContextMenu(null);
    } catch (error) {
      console.error('Failed to delete channel:', error);
    }
  };

  const handleVoiceChannelClick = async (channel: any) => {
    setCurrentChannel(channel);
    if (currentVoiceChannel !== channel.id) {
      try {
        await joinVoiceChannel(channel.id);
      } catch (error) {
        console.error('Failed to join voice channel:', error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="w-60 bg-gray-800 p-3">
        <div className="animate-pulse space-y-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-8 bg-gray-700 rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="w-60 bg-gray-800 flex flex-col">
        {/* Events Button */}
        <div className="p-3 border-b border-gray-700">
          <button
            onClick={() => navigate(`/servers/${serverId}/events`)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            <Calendar className="w-4 h-4" />
            <span className="text-sm font-medium">Events</span>
          </button>
        </div>

        {/* Text Channels */}
        <div className="p-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-gray-400 uppercase">
              Text Channels
            </h3>
            <button
              onClick={() => setShowCreateModal(true)}
              className="text-gray-400 hover:text-white transition-colors"
              title="Create Channel"
            >
              <span className="text-lg">+</span>
            </button>
          </div>
          {textChannels.length > 0 ? (
            <div className="space-y-1">
              {textChannels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => setCurrentChannel(channel)}
                  onContextMenu={(e) => handleContextMenu(e, channel.id, channel.name)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded transition-colors ${
                    currentChannel?.id === channel.id
                      ? 'bg-gray-700 text-white'
                      : 'text-gray-400 hover:bg-gray-700/50 hover:text-gray-300'
                  }`}
                >
                  <span className="text-xl">#</span>
                  <span className="text-sm font-medium truncate">{channel.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-500 text-center py-2">
              No channels yet. Click + to create one!
            </p>
          )}
        </div>

        {/* Voice Channels */}
        {voiceChannels.length > 0 && (
          <div className="p-3 border-t border-gray-700">
            <h3 className="text-xs font-semibold text-gray-400 uppercase mb-2">
              Voice Channels
            </h3>
            <div className="space-y-1">
              {voiceChannels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => handleVoiceChannelClick(channel)}
                  onContextMenu={(e) => handleContextMenu(e, channel.id, channel.name)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded transition-colors ${
                    currentVoiceChannel === channel.id
                      ? 'bg-green-600 text-white'
                      : currentChannel?.id === channel.id
                      ? 'bg-gray-700 text-white'
                      : 'text-gray-400 hover:bg-gray-700/50 hover:text-gray-300'
                  }`}
                >
                  <span className="text-xl">🔊</span>
                  <span className="text-sm font-medium truncate">{channel.name}</span>
                  {currentVoiceChannel === channel.id && (
                    <span className="ml-auto">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <CreateChannelModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        serverId={serverId}
      />

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          items={[
            {
              label: 'Mark As Read',
              icon: '✓',
              onClick: () => setContextMenu(null),
            },
            {
              label: 'Mute Channel',
              icon: '🔕',
              onClick: () => setContextMenu(null),
            },
            { separator: true } as any,
            {
              label: 'Edit Channel',
              icon: '⚙️',
              onClick: () => setContextMenu(null),
            },
            {
              label: 'Copy Channel ID',
              icon: '🆔',
              onClick: () => copyChannelId(contextMenu.channelId),
            },
            { separator: true } as any,
            {
              label: 'Delete Channel',
              icon: '🗑️',
              danger: true,
              onClick: () => handleDeleteChannel(contextMenu.channelId),
            },
          ]}
        />
      )}
    </>
  );
}
