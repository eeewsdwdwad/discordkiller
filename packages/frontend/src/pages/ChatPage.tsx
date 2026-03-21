import { useEffect, useState, useRef } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useServerStore } from '../stores/serverStore';
import { useChannelStore } from '../stores/channelStore';
import { useMessageStore } from '../stores/messageStore';
import { useVoiceStore } from '../stores/voiceStore';
import { useNotificationStore } from '../stores/notificationStore';
import { useEventSocket } from '../hooks/useEventSocket';
import { useDragAndDrop } from '../hooks/useDragAndDrop';
import { socketService } from '../lib/socket';
import VoiceChannel from '../components/VoiceChannel';
import { NotificationCenter } from '../components/NotificationCenter';
import { HomeScreen } from '../components/HomeScreen';
import { DragDropOverlay } from '../components/DragDropOverlay';
import { ErrorBoundary } from '../components/ErrorBoundary';
import {
  ServerListWithActions,
  ChannelList,
  MessageList,
  MessageInput,
  TypingIndicator,
  MemberList,
  SearchModal,
  QuickSwitcher,
  ShortcutsHelpModal,
} from '../components';
import { SearchResult } from '../lib/api/search';
import { Search } from 'lucide-react';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { FILE_SIZE_LIMITS } from '@nexus/shared';

export function ChatPage() {
  const { user } = useAuthStore();
  const { currentServer } = useServerStore();
  const { currentChannel, setCurrentChannel, channels } = useChannelStore();
  const { messages, addMessage, updateMessageInStore, removeMessage } = useMessageStore();
  const { currentVoiceChannel, leaveVoiceChannel, toggleMute, toggleDeafen } = useVoiceStore();
  const { markAllAsRead } = useNotificationStore();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isShortcutsHelpOpen, setIsShortcutsHelpOpen] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Initialize event socket handlers
  useEventSocket();

  // Drag and drop handler
  const {
    isDragging,
    error: dragError,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    clearError,
  } = useDragAndDrop({
    onFilesSelected: (files) => {
      setPendingFiles(files);
    },
    maxFileSize: FILE_SIZE_LIMITS.FREE_TIER,
    maxFiles: 10,
  });

  // Set up drag and drop listeners
  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;

    container.addEventListener('dragenter', handleDragEnter as any);
    container.addEventListener('dragleave', handleDragLeave as any);
    container.addEventListener('dragover', handleDragOver as any);
    container.addEventListener('drop', handleDrop as any);

    return () => {
      container.removeEventListener('dragenter', handleDragEnter as any);
      container.removeEventListener('dragleave', handleDragLeave as any);
      container.removeEventListener('dragover', handleDragOver as any);
      container.removeEventListener('drop', handleDrop as any);
    };
  }, [handleDragEnter, handleDragLeave, handleDragOver, handleDrop]);

  // Clear drag error after 5 seconds
  useEffect(() => {
    if (dragError) {
      const timer = setTimeout(clearError, 5000);
      return () => clearTimeout(timer);
    }
  }, [dragError, clearError]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    'quick-switcher': () => {}, // QuickSwitcher manages its own state via useQuickSwitcher hook
    'show-shortcuts': () => setIsShortcutsHelpOpen(true),
    'search-channel': () => setIsSearchOpen(true),
    'mark-all-read': () => markAllAsRead(),
    'toggle-mute': () => toggleMute(),
    'toggle-deafen': () => toggleDeafen(),
    'close-modal': () => {
      setIsSearchOpen(false);
      setIsShortcutsHelpOpen(false);
    },
    'navigate-channel-up': () => {
      if (!currentChannel || !currentServer) return;
      const serverChannels = channels.filter(c => c.serverId === currentServer.id);
      const currentIndex = serverChannels.findIndex(c => c.id === currentChannel.id);
      if (currentIndex > 0) {
        setCurrentChannel(serverChannels[currentIndex - 1]);
      }
    },
    'navigate-channel-down': () => {
      if (!currentChannel || !currentServer) return;
      const serverChannels = channels.filter(c => c.serverId === currentServer.id);
      const currentIndex = serverChannels.findIndex(c => c.id === currentChannel.id);
      if (currentIndex < serverChannels.length - 1) {
        setCurrentChannel(serverChannels[currentIndex + 1]);
      }
    },
  }, { context: 'chat' });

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
    <div className="flex h-screen bg-background-primary" ref={chatContainerRef}>
      {/* Drag and Drop Overlay */}
      <DragDropOverlay isVisible={isDragging} />

      {/* Drag Error Notification */}
      {dragError && (
        <div className="fixed top-4 right-4 z-50 max-w-md p-4 bg-red-900 border border-red-500 rounded-lg shadow-lg">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <p className="text-sm text-white font-medium">Upload Error</p>
              <p className="text-sm text-red-200 mt-1">{dragError}</p>
            </div>
            <button
              onClick={clearError}
              className="text-red-400 hover:text-red-300"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Server List Sidebar */}
      <ErrorBoundary>
        <ServerListWithActions />
      </ErrorBoundary>

      {/* Channel List Sidebar */}
      {currentServer && (
        <ErrorBoundary>
          <ChannelList serverId={currentServer.id} />
        </ErrorBoundary>
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {currentChannel ? (
          <>
            {/* Channel Header */}
            <div className="h-12 bg-background-secondary border-b border-border-primary flex items-center justify-between px-4">
              <div className="flex items-center">
                <span className="text-xl text-text-secondary mr-2">
                  {currentChannel.type === 'TEXT' ? '#' : '🔊'}
                </span>
                <span className="text-text-primary font-semibold">{currentChannel.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsSearchOpen(true)}
                  className="p-2 text-text-secondary hover:text-text-primary hover:bg-background-tertiary rounded transition-colors"
                  title="Search messages (Ctrl+F)"
                >
                  <Search className="w-5 h-5" />
                </button>
                <NotificationCenter />
              </div>
            </div>

            {/* Messages */}
            <ErrorBoundary>
              <MessageList channelId={currentChannel.id} />
            </ErrorBoundary>

            {/* Typing Indicator */}
            <TypingIndicator channelId={currentChannel.id} />

            {/* Message Input */}
            <MessageInput
              channelId={currentChannel.id}
              initialFiles={pendingFiles}
              onFilesClear={() => setPendingFiles([])}
            />
          </>
        ) : currentServer ? (
          <div className="flex-1 flex items-center justify-center bg-background-primary">
            <div className="text-center">
              <p className="text-text-secondary text-lg mb-2">
                Select a channel to start chatting
              </p>
            </div>
          </div>
        ) : (
          <HomeScreen />
        )}
      </div>

      {/* Member List Sidebar */}
      {currentServer && (
        <div className="w-60 bg-background-secondary border-l border-border-primary overflow-y-auto">
          <ErrorBoundary>
            <MemberList serverId={currentServer.id} />
          </ErrorBoundary>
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

      {/* Quick Switcher */}
      <QuickSwitcher />

      {/* Shortcuts Help Modal */}
      <ShortcutsHelpModal
        isOpen={isShortcutsHelpOpen}
        onClose={() => setIsShortcutsHelpOpen(false)}
      />
    </div>
  );
}
