import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { verifyAccessToken } from '../utils/jwt.js';
import prisma from '../config/database.js';
import { env } from './env.js';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  email?: string;
}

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
    console.log(`User connected: ${socket.userId}`);

    // Update user status to online
    if (socket.userId) {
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
          console.log(`User ${socket.userId} joined server ${serverId}`);
        }
      } catch (error) {
        console.error('Error joining server:', error);
      }
    });

    // Leave server rooms
    socket.on('server:leave', (serverId: string) => {
      socket.leave(`server:${serverId}`);
      console.log(`User ${socket.userId} left server ${serverId}`);
    });

    // Join channel room
    socket.on('channel:join', async (channelId: string) => {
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
          console.log(`User ${socket.userId} joined channel ${channelId}`);
        }
      } catch (error) {
        console.error('Error joining channel:', error);
      }
    });

    // Leave channel room
    socket.on('channel:leave', (channelId: string) => {
      socket.leave(`channel:${channelId}`);
      console.log(`User ${socket.userId} left channel ${channelId}`);
    });

    // Typing indicator
    // Typing indicator with authorization
    socket.on('typing:start', async (channelId: string) => {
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
        console.error('Typing start error:', error);
      }
    });

    socket.on('typing:stop', async (channelId: string) => {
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
        console.error('Typing stop error:', error);
      }
    });


    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.userId}`);

      if (socket.userId) {
        // Update user status to offline
        await prisma.user.update({
          where: { id: socket.userId },
          data: { status: 'OFFLINE' },
        });

        // Broadcast user offline status
        io.emit('user:status', {
          userId: socket.userId,
          status: 'OFFLINE',
        });
      }
    });
  });

  return io;
};
