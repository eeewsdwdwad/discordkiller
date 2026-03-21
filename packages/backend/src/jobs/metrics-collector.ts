import cron from 'node-cron';
import { MetricsService } from '../modules/insights/metrics.service.js';
import { logger } from '../utils/logger.js';

const metricsService = new MetricsService();

// Run daily at 1 AM
export const startMetricsCollector = () => {
  cron.schedule('0 1 * * *', async () => {
    logger.info('Starting daily metrics collection');
    try {
      await metricsService.collectDailyMetrics();
      logger.info('Daily metrics collection completed');
    } catch (error) {
      logger.error('Error in daily metrics collection', { error });
    }
  });

  logger.info('Metrics collector scheduled (daily at 1 AM)');
};
