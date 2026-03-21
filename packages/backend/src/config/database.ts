import { PrismaClient } from '@prisma/client';
import { slowQueryLogger, queryMetricsCollector } from '../middleware/slow-query-logger.js';
import { logger } from '../utils/logger.js';

const prisma = new PrismaClient({
  log: [
    { level: 'warn', emit: 'event' },
    { level: 'error', emit: 'event' },
  ],
});

// Add slow query logging middleware
prisma.$use(slowQueryLogger);

// Add query metrics collector
prisma.$use(queryMetricsCollector);

// Log warnings and errors
prisma.$on('warn', (e) => {
  logger.warn('Prisma warning', { message: e.message });
});

prisma.$on('error', (e) => {
  logger.error('Prisma error', { message: e.message });
});

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

export default prisma;

