import { socketService } from './socket';

export interface VoiceUser {
  userId: string;
  username: string;
  avatar?: string;
  muted: boolean;
  deafened: boolean;
  videoEnabled: boolean;
  screenSharing: boolean;
  speaking: boolean;
}

interface PeerConnection {
  connection: RTCPeerConnection;
  stream?: MediaStream;
}

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

export class WebRTCManager {
  private peerConnections: Map<string, PeerConnection> = new Map();
  private localStream: MediaStream | null = null;
  private screenStream: MediaStream | null = null;
  private channelId: string | null = null;
  private userId: string | null = null;

  private onUserStreamCallback?: (userId: string, stream: MediaStream) => void;
  private onUserLeftCallback?: (userId: string) => void;
  private onConnectionQualityCallback?: (userId: string, quality: 'good' | 'poor' | 'disconnected') => void;

  constructor() {
    this.setupSocketListeners();
  }

  private setupSocketListeners() {
    const socket = (socketService as any).socket;
    if (!socket) return;

    socket.on('voice:user-joined', async (data: { userId: string; channelId: string }) => {
      console.log('User joined voice:', data.userId);

      if (data.userId !== this.userId && this.localStream) {
        await this.createPeerConnection(data.userId, true);
      }
    });

    socket.on('voice:user-left', (data: { userId: string }) => {
      console.log('User left voice:', data.userId);
      this.closePeerConnection(data.userId);
      this.onUserLeftCallback?.(data.userId);
    });

    socket.on('voice:offer', async (data: { fromUserId: string; offer: RTCSessionDescriptionInit }) => {
      console.log('Received offer from:', data.fromUserId);
      await this.handleOffer(data.fromUserId, data.offer);
    });

    socket.on('voice:answer', async (data: { fromUserId: string; answer: RTCSessionDescriptionInit }) => {
      console.log('Received answer from:', data.fromUserId);
      await this.handleAnswer(data.fromUserId, data.answer);
    });

    socket.on('voice:ice-candidate', async (data: { fromUserId: string; candidate: RTCIceCandidateInit }) => {
      await this.handleIceCandidate(data.fromUserId, data.candidate);
    });
  }

  async joinVoiceChannel(channelId: string, userId: string, audioOnly: boolean = true): Promise<MediaStream> {
    this.channelId = channelId;
    this.userId = userId;

    try {
      // Check if mediaDevices is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        const isSecureContext = window.isSecureContext;
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

        if (!isSecureContext && !isLocalhost) {
          throw new Error('Voice/video requires HTTPS. Please access the app via HTTPS or localhost.');
        }
        throw new Error('Your browser does not support audio/video capture. Please use a modern browser like Chrome, Firefox, or Edge.');
      }

      // Get user media
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: audioOnly ? false : {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
      });

      // Notify server
      const socket = (socketService as any).socket;
      socket?.emit('voice:join', { channelId });

      return this.localStream;
    } catch (error) {
      console.error('Failed to get user media:', error);
      throw error;
    }
  }

  async leaveVoiceChannel() {
    // Stop all tracks
    this.localStream?.getTracks().forEach(track => track.stop());
    this.screenStream?.getTracks().forEach(track => track.stop());

    // Close all peer connections
    this.peerConnections.forEach((_, userId) => {
      this.closePeerConnection(userId);
    });

    // Notify server
    if (this.channelId) {
      const socket = (socketService as any).socket;
      socket?.emit('voice:leave', { channelId: this.channelId });
    }

    this.localStream = null;
    this.screenStream = null;
    this.channelId = null;
    this.peerConnections.clear();
  }

  private async createPeerConnection(userId: string, initiator: boolean): Promise<RTCPeerConnection> {
    const pc = new RTCPeerConnection(ICE_SERVERS);

    // Add local stream tracks
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        pc.addTrack(track, this.localStream!);
      });
    }

    // Handle incoming tracks
    pc.ontrack = (event) => {
      console.log('Received track from:', userId);
      const stream = event.streams[0];

      const peerConn = this.peerConnections.get(userId);
      if (peerConn) {
        peerConn.stream = stream;
      }

      this.onUserStreamCallback?.(userId, stream);
    };

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        const socket = (socketService as any).socket;
        socket?.emit('voice:ice-candidate', {
          targetUserId: userId,
          candidate: event.candidate.toJSON(),
          channelId: this.channelId,
        });
      }
    };

    // Monitor connection state
    pc.onconnectionstatechange = () => {
      console.log(`Connection state with ${userId}:`, pc.connectionState);

      if (pc.connectionState === 'connected') {
        this.onConnectionQualityCallback?.(userId, 'good');
      } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        this.onConnectionQualityCallback?.(userId, 'disconnected');
        this.closePeerConnection(userId);
      }
    };

    this.peerConnections.set(userId, { connection: pc });

    // If initiator, create and send offer
    if (initiator) {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const socket = (socketService as any).socket;
      socket?.emit('voice:offer', {
        targetUserId: userId,
        offer: pc.localDescription!.toJSON(),
        channelId: this.channelId,
      });
    }

    return pc;
  }

  private async handleOffer(userId: string, offer: RTCSessionDescriptionInit) {
    const pc = await this.createPeerConnection(userId, false);

    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    const socket = (socketService as any).socket;
    socket?.emit('voice:answer', {
      targetUserId: userId,
      answer: pc.localDescription!.toJSON(),
      channelId: this.channelId,
    });
  }

  private async handleAnswer(userId: string, answer: RTCSessionDescriptionInit) {
    const peerConn = this.peerConnections.get(userId);
    if (peerConn) {
      await peerConn.connection.setRemoteDescription(new RTCSessionDescription(answer));
    }
  }

  private async handleIceCandidate(userId: string, candidate: RTCIceCandidateInit) {
    const peerConn = this.peerConnections.get(userId);
    if (peerConn) {
      await peerConn.connection.addIceCandidate(new RTCIceCandidate(candidate));
    }
  }

  private closePeerConnection(userId: string) {
    const peerConn = this.peerConnections.get(userId);
    if (peerConn) {
      peerConn.connection.close();
      this.peerConnections.delete(userId);
    }
  }

  setMuted(muted: boolean) {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach(track => {
        track.enabled = !muted;
      });

      const socket = (socketService as any).socket;
      socket?.emit('voice:mute', {
        channelId: this.channelId,
        muted,
      });
    }
  }

  setDeafened(deafened: boolean) {
    // Deafen also mutes
    this.setMuted(deafened);

    const socket = (socketService as any).socket;
    socket?.emit('voice:deafen', {
      channelId: this.channelId,
      deafened,
    });
  }

  async toggleVideo(enabled: boolean) {
    if (!this.localStream) return;

    if (enabled && this.localStream.getVideoTracks().length === 0) {
      // Add video track
      const videoStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
      });

      const videoTrack = videoStream.getVideoTracks()[0];
      this.localStream.addTrack(videoTrack);

      // Add track to all peer connections
      this.peerConnections.forEach(({ connection }) => {
        connection.addTrack(videoTrack, this.localStream!);
      });
    } else {
      // Remove video tracks
      this.localStream.getVideoTracks().forEach(track => {
        track.stop();
        this.localStream!.removeTrack(track);
      });
    }

    const socket = (socketService as any).socket;
    socket?.emit('voice:video', {
      channelId: this.channelId,
      enabled,
    });
  }

  async startScreenShare(): Promise<MediaStream> {
    try {
      // Check if getDisplayMedia is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
        const isSecureContext = window.isSecureContext;
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

        if (!isSecureContext && !isLocalhost) {
          throw new Error('Screen sharing requires HTTPS. Please access the app via HTTPS or localhost.');
        }
        throw new Error('Screen sharing is not supported in your browser. Please use a modern browser like Chrome, Firefox, or Edge.');
      }

      this.screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 },
        },
        audio: false,
      });

      // Replace video track in all peer connections
      const screenTrack = this.screenStream.getVideoTracks()[0];

      this.peerConnections.forEach(({ connection }) => {
        const sender = connection.getSenders().find(s => s.track?.kind === 'video');
        if (sender) {
          sender.replaceTrack(screenTrack);
        } else {
          connection.addTrack(screenTrack, this.screenStream!);
        }
      });

      // Handle screen share stop
      screenTrack.onended = () => {
        this.stopScreenShare();
      };

      const socket = (socketService as any).socket;
      socket?.emit('voice:screen-share', {
        channelId: this.channelId,
        enabled: true,
      });

      return this.screenStream;
    } catch (error) {
      console.error('Failed to start screen share:', error);
      throw error;
    }
  }

  stopScreenShare() {
    if (this.screenStream) {
      this.screenStream.getTracks().forEach(track => track.stop());

      // Restore camera track if available
      if (this.localStream) {
        const videoTrack = this.localStream.getVideoTracks()[0];
        if (videoTrack) {
          this.peerConnections.forEach(({ connection }) => {
            const sender = connection.getSenders().find(s => s.track?.kind === 'video');
            if (sender) {
              sender.replaceTrack(videoTrack);
            }
          });
        }
      }

      this.screenStream = null;

      const socket = (socketService as any).socket;
      socket?.emit('voice:screen-share', {
        channelId: this.channelId,
        enabled: false,
      });
    }
  }

  onUserStream(callback: (userId: string, stream: MediaStream) => void) {
    this.onUserStreamCallback = callback;
  }

  onUserLeft(callback: (userId: string) => void) {
    this.onUserLeftCallback = callback;
  }

  onConnectionQuality(callback: (userId: string, quality: 'good' | 'poor' | 'disconnected') => void) {
    this.onConnectionQualityCallback = callback;
  }

  getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  getPeerStream(userId: string): MediaStream | undefined {
    return this.peerConnections.get(userId)?.stream;
  }
}

export const webrtcManager = new WebRTCManager();
