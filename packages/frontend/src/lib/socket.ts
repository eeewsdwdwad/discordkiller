import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;

  connect(token: string) {
    if (this.socket?.connected) {
      return this.socket;
    }

    // Socket.IO connects to base URL, not /api endpoint
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
    const baseUrl = apiUrl.replace('/api', '');

    this.socket = io(baseUrl, {
      auth: { token },
      transports: ['websocket'],
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinServer(serverId: string) {
    this.socket?.emit('server:join', serverId);
  }

  leaveServer(serverId: string) {
    this.socket?.emit('server:leave', serverId);
  }

  joinChannel(channelId: string) {
    this.socket?.emit('channel:join', channelId);
  }

  leaveChannel(channelId: string) {
    this.socket?.emit('channel:leave', channelId);
  }

  startTyping(channelId: string) {
    this.socket?.emit('typing:start', channelId);
  }

  stopTyping(channelId: string) {
    this.socket?.emit('typing:stop', channelId);
  }

  onMessage(callback: (message: any) => void) {
    this.socket?.on('message:new', callback);
  }

  onMessageUpdate(callback: (message: any) => void) {
    this.socket?.on('message:update', callback);
  }

  onMessageDelete(callback: (data: { id: string }) => void) {
    this.socket?.on('message:delete', callback);
  }

  onTypingStart(callback: (data: { userId: string; channelId: string }) => void) {
    this.socket?.on('typing:start', callback);
  }

  onTypingStop(callback: (data: { userId: string; channelId: string }) => void) {
    this.socket?.on('typing:stop', callback);
  }

  onUserStatus(callback: (data: { userId: string; status: string }) => void) {
    this.socket?.on('user:status', callback);
  }

  off(event: string, callback?: any) {
    this.socket?.off(event, callback);
  }
}

export const socketService = new SocketService();
