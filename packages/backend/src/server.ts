import { createServer } from 'http';
import app from './app.js';
import { env } from './config/env.js';
import prisma from './config/database.js';
import redis from './config/redis.js';
import { initializeSocketIO } from './config/socket.js';
import { initializeBotGateway } from './modules/bots/bot.gateway.js';
import { initializeMeilisearch } from './config/meilisearch.js';
import { SpotifyService } from './modules/activities/spotify.service.js';
import { EventReminderService } from './modules/events/eventReminders.js';
import { startMetricsCollector } from './jobs/metrics-collector.js';
import { logger } from './utils/logger.js';

const httpServer = createServer(app);

// Initialize Socket.IO with authentication
const io = initializeSocketIO(httpServer);

// Initialize Bot Gateway
const botGateway = initializeBotGateway(httpServer);

// Initialize Event Reminder Service
const eventReminderService = new EventReminderService(io);

// Make io and botGateway available to controllers
app.set('io', io);
app.set('botGateway', botGateway);

// Initialize Spotify service
const spotifyService = new SpotifyService(io);
app.set('spotifyService', spotifyService);

const PORT = parseInt(env.PORT, 10);

const startServer = async () => {
  try {
    // Connect to Redis
    await redis.connect();
    logger.info('Redis connected');

    // Test database connection
    await prisma.$connect();
    logger.info('Database connected');

    // Initialize Meilisearch
    try {
      await initializeMeilisearch();
      logger.info('Meilisearch initialized');
    } catch (error) {
      logger.error('Failed to initialize Meilisearch', { error });
      logger.warn('Search functionality will be unavailable');
    }

    // Start Spotify polling
    if (env.SPOTIFY_CLIENT_ID && env.SPOTIFY_CLIENT_SECRET) {
      spotifyService.startPolling(30000); // Poll every 30 seconds
      logger.info('Spotify service started');
    } else {
      logger.warn('Spotify credentials not configured, Spotify integration disabled');
    }

    httpServer.listen(PORT, '0.0.0.0', () => {
      logger.info('Server started', {
        port: PORT,
        host: '0.0.0.0',
        external: `http://5.206.227.170:${PORT}`,
        environment: env.NODE_ENV,
      });

      // Start event reminder service
      eventReminderService.start();

      // Start metrics collector
      startMetricsCollector();
    });
  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  spotifyService.stopPolling();
  eventReminderService.stop();
  await prisma.$disconnect();
  await redis.quit();
  httpServer.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

startServer();

export { io, botGateway };
