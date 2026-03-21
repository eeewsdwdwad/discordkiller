import { createServer } from 'http';
import app from './app.js';
import { env } from './config/env.js';
import prisma from './config/database.js';
import redis from './config/redis.js';
import { initializeSocketIO } from './config/socket.js';

const httpServer = createServer(app);

// Initialize Socket.IO with authentication
const io = initializeSocketIO(httpServer);

// Make io available to controllers
app.set('io', io);

const PORT = parseInt(env.PORT, 10);

const startServer = async () => {
  try {
    // Connect to Redis
    await redis.connect();
    
    // Test database connection
    await prisma.$connect();
    console.log('Database connected');

    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://0.0.0.0:${PORT}`);
      console.log(`External: http://5.206.227.170:${PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  await prisma.$disconnect();
  await redis.quit();
  httpServer.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

startServer();

export { io };
