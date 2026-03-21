import { io, Socket } from 'socket.io-client';
import { syncService } from './syncService';
import { useOfflineStore } from '../stores/offlineStore';

class SocketService {
  private socket: Socket | null = null;
  private userId: string | null = null;

  connect(token: string, userId?: string) {
    if (this.socket?.connected) {
      return this.socket;
    }

    if (userId) {
      this.userId = userId;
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
      useOfflineStore.getState().setOnline(true);

      // Sync queued messages when reconnecting
      if (this.userId) {
        syncService.fullSync(this.userId).catch((error) => {
          console.error('Failed to sync on reconnect:', error);
        });
      }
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

  // Voice methods
  joinVoice(channelId: string) {
    this.socket?.emit('voice:join', { channelId });
  }

  leaveVoice(channelId: string) {
    this.socket?.emit('voice:leave', { channelId });
  }

  sendVoiceOffer(targetUserId: string, offer: RTCSessionDescriptionInit, channelId: string) {
    this.socket?.emit('voice:offer', { targetUserId, offer, channelId });
  }

  sendVoiceAnswer(targetUserId: string, answer: RTCSessionDescriptionInit, channelId: string) {
    this.socket?.emit('voice:answer', { targetUserId, answer, channelId });
  }

  sendIceCandidate(targetUserId: string, candidate: RTCIceCandidateInit, channelId: string) {
    this.socket?.emit('voice:ice-candidate', { targetUserId, candidate, channelId });
  }

  setMuted(channelId: string, muted: boolean) {
    this.socket?.emit('voice:mute', { channelId, muted });
  }

  setDeafened(channelId: string, deafened: boolean) {
    this.socket?.emit('voice:deafen', { channelId, deafened });
  }

  setVideo(channelId: string, enabled: boolean) {
    this.socket?.emit('voice:video', { channelId, enabled });
  }

  setScreenShare(channelId: string, enabled: boolean) {
    this.socket?.emit('voice:screen-share', { channelId, enabled });
  }

  onVoiceUserJoined(callback: (data: { userId: string; channelId: string }) => void) {
    this.socket?.on('voice:user-joined', callback);
  }

  onVoiceUserLeft(callback: (data: { userId: string; channelId: string }) => void) {
    this.socket?.on('voice:user-left', callback);
  }

  onVoiceOffer(callback: (data: { fromUserId: string; offer: RTCSessionDescriptionInit; channelId: string }) => void) {
    this.socket?.on('voice:offer', callback);
  }

  onVoiceAnswer(callback: (data: { fromUserId: string; answer: RTCSessionDescriptionInit; channelId: string }) => void) {
    this.socket?.on('voice:answer', callback);
  }

  onIceCandidate(callback: (data: { fromUserId: string; candidate: RTCIceCandidateInit; channelId: string }) => void) {
    this.socket?.on('voice:ice-candidate', callback);
  }

  onUserMuted(callback: (data: { userId: string; muted: boolean }) => void) {
    this.socket?.on('voice:user-muted', callback);
  }

  onUserDeafened(callback: (data: { userId: string; deafened: boolean }) => void) {
    this.socket?.on('voice:user-deafened', callback);
  }

  onUserVideo(callback: (data: { userId: string; enabled: boolean }) => void) {
    this.socket?.on('voice:user-video', callback);
  }

  onUserScreenShare(callback: (data: { userId: string; enabled: boolean }) => void) {
    this.socket?.on('voice:user-screen-share', callback);
  }

  onReactionAdd(callback: (data: { messageId: string; reaction: any }) => void) {
    this.socket?.on('reaction:add', callback);
  }

  onReactionRemove(callback: (data: { messageId: string; userId: string; emoji: string }) => void) {
    this.socket?.on('reaction:remove', callback);
  }

  onNotification(callback: (notification: any) => void) {
    this.socket?.on('notification:new', callback);
  }

  // Event socket handlers
  onEventCreated(callback: (event: any) => void) {
    this.socket?.on('event:created', callback);
  }

  onEventUpdated(callback: (event: any) => void) {
    this.socket?.on('event:updated', callback);
  }

  onEventDeleted(callback: (data: { id: string }) => void) {
    this.socket?.on('event:deleted', callback);
  }

  onEventRSVP(callback: (data: { eventId: string; rsvp: any }) => void) {
    this.socket?.on('event:rsvp', callback);
  }

  onEventStarting(callback: (data: { id: string; name: string; startTime: string; channelId?: string }) => void) {
    this.socket?.on('event:starting', callback);
  }

  off(event: string, callback?: any) {
    this.socket?.off(event, callback);
  }

  on(event: string, callback: any) {
    this.socket?.on(event, callback);
  }

  emit(event: string, ...args: any[]) {
    this.socket?.emit(event, ...args);
  }

  getSocket() {
    return this.socket;
  }
}

export const socketService = new SocketService();
export const socket = socketService;
