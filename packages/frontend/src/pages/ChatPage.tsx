import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useServerStore } from '../stores/serverStore';
import { useChannelStore } from '../stores/channelStore';
import { useMessageStore } from '../stores/messageStore';
import { socketService } from '../lib/socket';
import {
  ServerListWithActions,
  ChannelList,
  MessageList,
  MessageInput,
  TypingIndicator,
  MemberList,
} from '../components';

export function ChatPage() {
  const { user } = useAuthStore();
  const { currentServer } = useServerStore();
  const { currentChannel } = useChannelStore();
  const { addMessage, updateMessageInStore, removeMessage } = useMessageStore();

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

    socketService.onMessage(handleNewMessage);
    socketService.onMessageUpdate(handleMessageUpdate);
    socketService.onMessageDelete(handleMessageDelete);

    return () => {
      socketService.off('message:new', handleNewMessage);
      socketService.off('message:update', handleMessageUpdate);
      socketService.off('message:delete', handleMessageDelete);
    };
  }, [currentChannel, addMessage, updateMessageInStore, removeMessage]);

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
            <div className="h-12 bg-gray-800 border-b border-gray-700 flex items-center px-4">
              <span className="text-xl text-gray-400 mr-2">
                {currentChannel.type === 'TEXT' ? '#' : '🔊'}
              </span>
              <span className="text-white font-semibold">{currentChannel.name}</span>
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
    </div>
  );
}
