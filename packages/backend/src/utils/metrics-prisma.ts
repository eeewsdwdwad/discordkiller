import { PrismaClient } from '@prisma/client';
import { dbQueryDuration, dbQueriesTotal } from '../utils/metrics.js';

export class MetricsPrismaClient extends PrismaClient {
  constructor() {
    super();

    // Middleware to track query metrics
    this.$use(async (params, next) => {
      const start = Date.now();
      const operation = params.action;
      const model = params.model || 'unknown';

      try {
        const result = await next(params);
        const duration = (Date.now() - start) / 1000;

        // Record metrics
        dbQueryDuration.observe({ operation, model }, duration);
        dbQueriesTotal.inc({ operation, model });

        return result;
      } catch (error) {
        const duration = (Date.now() - start) / 1000;
        dbQueryDuration.observe({ operation, model }, duration);
        dbQueriesTotal.inc({ operation, model });
        throw error;
      }
    });
  }
}
