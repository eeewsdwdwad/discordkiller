import { Server as SocketServer } from 'socket.io';
import { Server as HttpServer } from 'http';
import prisma from '../../config/database.js';
import { verifyAccessToken } from '../../utils/jwt.js';
import { logger } from '../../utils/logger.js';

interface BotSocketData {
  botId: string;
  botName: string;
}

/**
 * Initialize WebSocket gateway for bots
 * Bots can connect to receive real-time events
 */
export const initializeBotGateway = (httpServer: HttpServer) => {
  const io = new SocketServer(httpServer, {
    path: '/bot-gateway',
    cors: {
      origin: '*', // Bots can connect from anywhere
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', async (socket) => {
    logger.info('Bot attempting to connect', { socketId: socket.id });

    // Authenticate bot
    const token = socket.handshake.auth.token;

    if (!token || !token.startsWith('Bot.')) {
      logger.warn('Bot connection rejected: invalid token format', { socketId: socket.id });
      socket.disconnect();
      return;
    }

    try {
      // Verify bot token
      const bot = await prisma.bot.findUnique({
        where: { token },
        select: {
          id: true,
          name: true,
          installations: {
            select: {
              serverId: true,
            },
          },
        },
      });

      if (!bot) {
        logger.warn('Bot connection rejected: invalid token', { socketId: socket.id });
        socket.disconnect();
        return;
      }

      // Store bot data in socket
      socket.data = {
        botId: bot.id,
        botName: bot.name,
      } as BotSocketData;

      // Join rooms for all servers the bot is installed in
      bot.installations.forEach((installation) => {
        socket.join(`server:${installation.serverId}`);
      });

      logger.info('Bot connected', {
        socketId: socket.id,
        botId: bot.id,
        botName: bot.name,
        serverCount: bot.installations.length,
      });

      // Send ready event
      socket.emit('READY', {
        bot: {
          id: bot.id,
          name: bot.name,
        },
        guilds: bot.installations.map((i) => ({ id: i.serverId })),
      });

      // Handle heartbeat
      socket.on('heartbeat', () => {
        socket.emit('heartbeat_ack');
      });

      // Handle disconnect
      socket.on('disconnect', () => {
        logger.info('Bot disconnected', {
          socketId: socket.id,
          botId: socket.data.botId,
        });
      });

    } catch (error) {
      logger.error('Bot authentication error', { error, socketId: socket.id });
      socket.disconnect();
    }
  });

  return io;
};

/**
 * Emit bot event to all connected bots in a server
 */
export const emitBotEvent = (
  io: SocketServer,
  serverId: string,
  eventName: string,
  data: any
) => {
  io.to(`server:${serverId}`).emit(eventName, data);
  logger.debug('Bot event emitted', { serverId, eventName });
};
