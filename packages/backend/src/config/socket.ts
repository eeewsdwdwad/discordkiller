import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { verifyAccessToken } from '../utils/jwt.js';
import prisma from '../config/database.js';
import { env } from './env.js';
import { SocketRateLimiter } from '../middleware/socket-rate-limit.js';
import { websocketConnectionsActive, websocketMessagesTotal } from '../utils/metrics.js';
import { logger } from '../utils/logger.js';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  email?: string;
}

// Create rate limiters for different event types
const typingRateLimiter = new SocketRateLimiter({ windowMs: 3000, maxRequests: 5 }); // 5 per 3 seconds
const voiceRateLimiter = new SocketRateLimiter({ windowMs: 1000, maxRequests: 10 }); // 10 per second
const generalRateLimiter = new SocketRateLimiter({ windowMs: 1000, maxRequests: 20 }); // 20 per second

export const initializeSocketIO = (httpServer: HTTPServer) => {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.FRONTEND_URL,
      credentials: true,
    },
  });

  // Authentication middleware
  io.use(async (socket: any, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication error'));
      }

      const payload = verifyAccessToken(token);
      socket.userId = payload.userId;
      socket.email = payload.email;

      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket: AuthenticatedSocket) => {
    logger.info('WebSocket user connected', { userId: socket.userId });

    // Track WebSocket connection
    websocketConnectionsActive.inc();

    // Update user status to online
    if (socket.userId) {
      // Join user-specific room for friend notifications
      socket.join(`user:${socket.userId}`);

      await prisma.user.update({
        where: { id: socket.userId },
        data: { status: 'ONLINE' },
      });

      // Broadcast user online status
      io.emit('user:status', {
        userId: socket.userId,
        status: 'ONLINE',
      });
    }

    // Join server rooms
    socket.on('server:join', async (serverId: string) => {
      if (generalRateLimiter.isRateLimited(socket, 'server:join')) {
        return socket.emit('error', { message: 'Rate limit exceeded' });
      }

      try {
        // Verify user is member of server
        const member = await prisma.serverMember.findFirst({
          where: {
            serverId,
            userId: socket.userId,
          },
        });

        if (member) {
          socket.join(`server:${serverId}`);
          logger.debug('User joined server room', { userId: socket.userId, serverId });
        }
      } catch (error) {
        logger.error('Failed to join server room', { error, userId: socket.userId, serverId });
      }
    });

    // Leave server rooms
    socket.on('server:leave', (serverId: string) => {
      if (generalRateLimiter.isRateLimited(socket, 'server:leave')) {
        return socket.emit('error', { message: 'Rate limit exceeded' });
      }

      socket.leave(`server:${serverId}`);
      logger.debug('User left server room', { userId: socket.userId, serverId });
    });

    // Join channel room
    socket.on('channel:join', async (channelId: string) => {
      if (generalRateLimiter.isRateLimited(socket, 'channel:join')) {
        return socket.emit('error', { message: 'Rate limit exceeded' });
      }

      try {
        // Verify user has access to channel
        const channel = await prisma.channel.findUnique({
          where: { id: channelId },
          include: {
            server: {
              include: {
                members: {
                  where: { userId: socket.userId },
                },
              },
            },
          },
        });

        if (channel && channel.server.members.length > 0) {
          socket.join(`channel:${channelId}`);
          logger.debug('User joined channel room', { userId: socket.userId, channelId });
        }
      } catch (error) {
        logger.error('Failed to join channel room', { error, userId: socket.userId, channelId });
      }
    });

    // Leave channel room
    socket.on('channel:leave', (channelId: string) => {
      if (generalRateLimiter.isRateLimited(socket, 'channel:leave')) {
        return socket.emit('error', { message: 'Rate limit exceeded' });
      }

      socket.leave(`channel:${channelId}`);
      logger.debug('User left channel room', { userId: socket.userId, channelId });
    });

    // Typing indicator with rate limiting
    socket.on('typing:start', async (channelId: string) => {
      if (typingRateLimiter.isRateLimited(socket, 'typing:start')) {
        return; // Silently ignore rate limited typing events
      }

      websocketMessagesTotal.inc({ event: 'typing:start', direction: 'inbound' });

      try {
        const channel = await prisma.channel.findUnique({
          where: { id: channelId },
          include: {
            server: {
              include: {
                members: { where: { userId: socket.userId } }
              }
            }
          }
        });
        
        if (channel && channel.server.members.length > 0) {
          socket.to(`channel:${channelId}`).emit('typing:start', {
            userId: socket.userId,
            channelId,
          });
        }
      } catch (error) {
        logger.error('Failed to emit typing start', { error, userId: socket.userId, channelId });
      }
    });

    socket.on('typing:stop', async (channelId: string) => {
      if (typingRateLimiter.isRateLimited(socket, 'typing:stop')) {
        return; // Silently ignore rate limited typing events
      }

      websocketMessagesTotal.inc({ event: 'typing:stop', direction: 'inbound' });

      try {
        const channel = await prisma.channel.findUnique({
          where: { id: channelId },
          include: {
            server: {
              include: {
                members: { where: { userId: socket.userId } }
              }
            }
          }
        });
        
        if (channel && channel.server.members.length > 0) {
          socket.to(`channel:${channelId}`).emit('typing:stop', {
            userId: socket.userId,
            channelId,
          });
        }
      } catch (error) {
        logger.error('Failed to emit typing stop', { error, userId: socket.userId, channelId });
      }
    });

    // WebRTC Voice Signaling Events with rate limiting
    socket.on('voice:join', async (data: { channelId: string }) => {
      if (voiceRateLimiter.isRateLimited(socket, 'voice:join')) {
        return socket.emit('error', { message: 'Rate limit exceeded' });
      }

      try {
        const { channelId } = data;

        // Verify user has access to channel
        const channel = await prisma.channel.findUnique({
          where: { id: channelId },
          include: {
            server: {
              include: {
                members: {
                  where: { userId: socket.userId },
                },
              },
            },
          },
        });

        if (channel && channel.type === 'VOICE' && channel.server.members.length > 0) {
          socket.join(`voice:${channelId}`);
          socket.to(`voice:${channelId}`).emit('voice:user-joined', {
            userId: socket.userId,
            channelId,
          });
          logger.debug('User joined voice channel', { userId: socket.userId, channelId });
        }
      } catch (error) {
        logger.error('Failed to join voice channel', { error, userId: socket.userId, channelId });
      }
    });

    socket.on('voice:leave', (data: { channelId: string }) => {
      if (voiceRateLimiter.isRateLimited(socket, 'voice:leave')) {
        return socket.emit('error', { message: 'Rate limit exceeded' });
      }

      const { channelId } = data;
      socket.leave(`voice:${channelId}`);
      socket.to(`voice:${channelId}`).emit('voice:user-left', {
        userId: socket.userId,
        channelId,
      });
      logger.debug('User left voice channel', { userId: socket.userId, channelId });
    });

    // WebRTC Signaling with rate limiting
    socket.on('voice:offer', (data: { targetUserId: string; offer: RTCSessionDescriptionInit; channelId: string }) => {
      if (voiceRateLimiter.isRateLimited(socket, 'voice:offer')) {
        return socket.emit('error', { message: 'Rate limit exceeded' });
      }

      const { targetUserId, offer, channelId } = data;
      io.sockets.sockets.forEach((targetSocket: any) => {
        if (targetSocket.userId === targetUserId) {
          targetSocket.emit('voice:offer', {
            fromUserId: socket.userId,
            offer,
            channelId,
          });
        }
      });
    });

    socket.on('voice:answer', (data: { targetUserId: string; answer: RTCSessionDescriptionInit; channelId: string }) => {
      if (voiceRateLimiter.isRateLimited(socket, 'voice:answer')) {
        return socket.emit('error', { message: 'Rate limit exceeded' });
      }

      const { targetUserId, answer, channelId } = data;
      io.sockets.sockets.forEach((targetSocket: any) => {
        if (targetSocket.userId === targetUserId) {
          targetSocket.emit('voice:answer', {
            fromUserId: socket.userId,
            answer,
            channelId,
          });
        }
      });
    });

    socket.on('voice:ice-candidate', (data: { targetUserId: string; candidate: RTCIceCandidateInit; channelId: string }) => {
      if (voiceRateLimiter.isRateLimited(socket, 'voice:ice-candidate')) {
        return socket.emit('error', { message: 'Rate limit exceeded' });
      }

      const { targetUserId, candidate, channelId } = data;
      io.sockets.sockets.forEach((targetSocket: any) => {
        if (targetSocket.userId === targetUserId) {
          targetSocket.emit('voice:ice-candidate', {
            fromUserId: socket.userId,
            candidate,
            channelId,
          });
        }
      });
    });

    // Voice state changes with rate limiting
    socket.on('voice:mute', (data: { channelId: string; muted: boolean }) => {
      if (voiceRateLimiter.isRateLimited(socket, 'voice:mute')) {
        return;
      }

      const { channelId, muted } = data;
      socket.to(`voice:${channelId}`).emit('voice:user-muted', {
        userId: socket.userId,
        muted,
      });
    });

    socket.on('voice:deafen', (data: { channelId: string; deafened: boolean }) => {
      if (voiceRateLimiter.isRateLimited(socket, 'voice:deafen')) {
        return;
      }

      const { channelId, deafened } = data;
      socket.to(`voice:${channelId}`).emit('voice:user-deafened', {
        userId: socket.userId,
        deafened,
      });
    });

    socket.on('voice:video', (data: { channelId: string; enabled: boolean }) => {
      if (voiceRateLimiter.isRateLimited(socket, 'voice:video')) {
        return;
      }

      const { channelId, enabled } = data;
      socket.to(`voice:${channelId}`).emit('voice:user-video', {
        userId: socket.userId,
        enabled,
      });
    });

    socket.on('voice:screen-share', (data: { channelId: string; enabled: boolean }) => {
      if (voiceRateLimiter.isRateLimited(socket, 'voice:screen-share')) {
        return;
      }

      const { channelId, enabled } = data;
      socket.to(`voice:${channelId}`).emit('voice:user-screen-share', {
        userId: socket.userId,
        enabled,
      });
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      logger.info('WebSocket user disconnected', { userId: socket.userId });

      // Track WebSocket disconnection
      websocketConnectionsActive.dec();

      // Clear rate limit entries for this socket
      typingRateLimiter.clearSocket(socket);
      voiceRateLimiter.clearSocket(socket);
      generalRateLimiter.clearSocket(socket);

      if (socket.userId) {
        await prisma.voiceSession.updateMany({
          where: {
            userId: socket.userId,
            leftAt: null,
          },
          data: {
            leftAt: new Date(),
          },
        });

        await prisma.user.update({
          where: { id: socket.userId },
          data: { status: 'OFFLINE' },
        });

        io.emit('user:status', {
          userId: socket.userId,
          status: 'OFFLINE',
        });
      }
    });
  });

  return io;
};

let ioInstance: SocketIOServer | null = null;

export const setIO = (io: SocketIOServer) => {
  ioInstance = io;
};

export const getIO = (): SocketIOServer => {
  if (!ioInstance) {
    throw new Error('Socket.IO not initialized');
  }
  return ioInstance;
};
