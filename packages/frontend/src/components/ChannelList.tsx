import { useEffect } from 'react';
import { useChannelStore } from '../stores/channelStore';

interface ChannelListProps {
  serverId: string;
}

export function ChannelList({ serverId }: ChannelListProps) {
  const { channels, currentChannel, setCurrentChannel, fetchChannels, isLoading } = useChannelStore();

  useEffect(() => {
    if (serverId) {
      fetchChannels(serverId);
    }
  }, [serverId, fetchChannels]);

  const textChannels = channels.filter(c => c.type === 'TEXT');
  const voiceChannels = channels.filter(c => c.type === 'VOICE');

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
    <div className="w-60 bg-gray-800 flex flex-col">
      {/* Text Channels */}
      {textChannels.length > 0 && (
        <div className="p-3">
          <h3 className="text-xs font-semibold text-gray-400 uppercase mb-2">
            Text Channels
          </h3>
          <div className="space-y-1">
            {textChannels.map((channel) => (
              <button
                key={channel.id}
                onClick={() => setCurrentChannel(channel)}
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
        </div>
      )}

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
                onClick={() => setCurrentChannel(channel)}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded transition-colors ${
                  currentChannel?.id === channel.id
                    ? 'bg-gray-700 text-white'
                    : 'text-gray-400 hover:bg-gray-700/50 hover:text-gray-300'
                }`}
              >
                <span className="text-xl">🔊</span>
                <span className="text-sm font-medium truncate">{channel.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
