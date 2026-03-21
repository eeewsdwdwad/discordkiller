import { Server as SocketServer, Socket } from 'socket.io';
import { logger } from '../../utils/logger.js';

interface TypingData {
  userId: string;
  username: string;
}

/**
 * Initialize DM-related Socket.IO events
 */
export const initializeDMGateway = (io: SocketServer) => {
  io.on('connection', (socket: Socket) => {
    const userId = socket.data.userId;

    if (!userId) {
      return;
    }

    // Handle typing indicator in DMs
    socket.on('dm:typing', (data: { receiverId: string }) => {
      const typingData: TypingData = {
        userId,
        username: socket.data.username,
      };

      io.to(`user:${data.receiverId}`).emit('dm:typing', typingData);
    });

    // Handle stop typing in DMs
    socket.on('dm:stop-typing', (data: { receiverId: string }) => {
      io.to(`user:${data.receiverId}`).emit('dm:stop-typing', { userId });
    });

    logger.debug('DM gateway initialized for user', { userId });
  });
};
