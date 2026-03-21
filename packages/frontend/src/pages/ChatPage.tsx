import { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useServerStore } from '../stores/serverStore';
import { useChannelStore } from '../stores/channelStore';
import { useMessageStore } from '../stores/messageStore';
import { useVoiceStore } from '../stores/voiceStore';
import { socketService } from '../lib/socket';
import VoiceChannel from '../components/VoiceChannel';
import { NotificationCenter } from '../components/NotificationCenter';
import {
  ServerListWithActions,
  ChannelList,
  MessageList,
  MessageInput,
  TypingIndicator,
  MemberList,
  SearchModal,
} from '../components';
import { SearchResult } from '../lib/api/search';
import { Search } from 'lucide-react';

export function ChatPage() {
  const { user } = useAuthStore();
  const { currentServer } = useServerStore();
  const { currentChannel, setCurrentChannel } = useChannelStore();
  const { messages, addMessage, updateMessageInStore, removeMessage } = useMessageStore();
  const { currentVoiceChannel, leaveVoiceChannel } = useVoiceStore();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Keyboard shortcut for search (Ctrl+F or Cmd+F)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchResultClick = async (result: SearchResult) => {
    // Navigate to the channel where the message is located
    if (result.channelId !== currentChannel?.id) {
      setCurrentChannel({ id: result.channelId } as any);
    }
  };

  useEffect(() => {
    // Connect to Socket.IO when user is authenticated
    if (user) {
      const token = localStorage.getItem('accessToken');
      if (token) {
        socketService.connect(token);
      }
    }

    return () => {
      socketService.disconnect();
    };
  }, [user]);

  useEffect(() => {
    // Join server room when server changes
    if (currentServer) {
      socketService.joinServer(currentServer.id);
    }

    return () => {
      if (currentServer) {
        socketService.leaveServer(currentServer.id);
      }
    };
  }, [currentServer]);

  useEffect(() => {
    // Join channel room when channel changes
    if (currentChannel) {
      socketService.joinChannel(currentChannel.id);
    }

    return () => {
      if (currentChannel) {
        socketService.leaveChannel(currentChannel.id);
      }
    };
  }, [currentChannel]);

  useEffect(() => {
    // Set up real-time message handlers
    const handleNewMessage = (message: any) => {
      addMessage(message);
    };

    const handleMessageUpdate = (message: any) => {
      updateMessageInStore(message);
    };

    const handleMessageDelete = (data: { id: string }) => {
      if (currentChannel) {
        removeMessage(data.id, currentChannel.id);
      }
    };

    const handleReactionAdd = (data: { messageId: string; reaction: any }) => {
      if (currentChannel) {
        const channelMessages = messages[currentChannel.id] || [];
        const message = channelMessages.find((m) => m.id === data.messageId);
        if (message) {
          // Refetch reactions or update optimistically
          updateMessageInStore({ ...message });
        }
      }
    };

    const handleReactionRemove = (data: { messageId: string; userId: string; emoji: string }) => {
      if (currentChannel) {
        const channelMessages = messages[currentChannel.id] || [];
        const message = channelMessages.find((m) => m.id === data.messageId);
        if (message) {
          updateMessageInStore({ ...message });
        }
      }
    };

    socketService.onMessage(handleNewMessage);
    socketService.onMessageUpdate(handleMessageUpdate);
    socketService.onMessageDelete(handleMessageDelete);
    socketService.onReactionAdd(handleReactionAdd);
    socketService.onReactionRemove(handleReactionRemove);

    return () => {
      socketService.off('message:new', handleNewMessage);
      socketService.off('message:update', handleMessageUpdate);
      socketService.off('message:delete', handleMessageDelete);
      socketService.off('reaction:add', handleReactionAdd);
      socketService.off('reaction:remove', handleReactionRemove);
    };
  }, [currentChannel, messages, addMessage, updateMessageInStore, removeMessage]);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <p className="text-gray-400">Please log in to continue</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-900">
      {/* Server List Sidebar */}
      <ServerListWithActions />

      {/* Channel List Sidebar */}
      {currentServer && <ChannelList serverId={currentServer.id} />}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {currentChannel ? (
          <>
            {/* Channel Header */}
            <div className="h-12 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-4">
              <div className="flex items-center">
                <span className="text-xl text-gray-400 mr-2">
                  {currentChannel.type === 'TEXT' ? '#' : '🔊'}
                </span>
                <span className="text-white font-semibold">{currentChannel.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsSearchOpen(true)}
                  className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors"
                  title="Search messages (Ctrl+F)"
                >
                  <Search className="w-5 h-5" />
                </button>
                <NotificationCenter />
              </div>
            </div>

            {/* Messages */}
            <MessageList channelId={currentChannel.id} />

            {/* Typing Indicator */}
            <TypingIndicator channelId={currentChannel.id} />

            {/* Message Input */}
            <MessageInput channelId={currentChannel.id} />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-400 text-lg mb-2">
                {currentServer ? 'Select a channel to start chatting' : 'Select a server to get started'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Member List Sidebar */}
      {currentServer && (
        <div className="w-60 bg-gray-800 border-l border-gray-700 overflow-y-auto">
          <MemberList serverId={currentServer.id} />
        </div>
      )}

      {/* Voice Channel Overlay */}
      {currentVoiceChannel && currentChannel && currentChannel.type === 'VOICE' && user && (
        <VoiceChannel
          channelId={currentVoiceChannel}
          channelName={currentChannel.name}
          currentUserId={user.id}
          onClose={async () => {
            await leaveVoiceChannel(currentVoiceChannel);
          }}
        />
      )}

      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        serverId={currentServer?.id}
        channelId={currentChannel?.id}
        onResultClick={handleSearchResultClick}
      />
    </div>
  );
}
