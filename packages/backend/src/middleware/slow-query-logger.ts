import { Prisma } from '@prisma/client';
import { logger } from '../utils/logger.js';

/**
 * Slow query threshold in milliseconds
 */
const SLOW_QUERY_THRESHOLD = 100;

/**
 * Prisma middleware to log slow queries
 */
export const slowQueryLogger: Prisma.Middleware = async (params, next) => {
  const start = Date.now();

  try {
    const result = await next(params);
    const duration = Date.now() - start;

    // Log slow queries
    if (duration > SLOW_QUERY_THRESHOLD) {
      logger.warn('Slow query detected', {
        model: params.model,
        action: params.action,
        duration: `${duration}ms`,
        args: JSON.stringify(params.args).substring(0, 500), // Limit args length
      });
    }

    return result;
  } catch (error) {
    const duration = Date.now() - start;

    logger.error('Query error', {
      model: params.model,
      action: params.action,
      duration: `${duration}ms`,
      error,
    });

    throw error;
  }
};

/**
 * Query metrics collector
 */
class QueryMetrics {
  private metrics: Map<string, { count: number; totalDuration: number; maxDuration: number }> = new Map();

  record(model: string, action: string, duration: number): void {
    const key = `${model}.${action}`;
    const existing = this.metrics.get(key) || { count: 0, totalDuration: 0, maxDuration: 0 };

    this.metrics.set(key, {
      count: existing.count + 1,
      totalDuration: existing.totalDuration + duration,
      maxDuration: Math.max(existing.maxDuration, duration),
    });
  }

  getMetrics(): Record<string, any> {
    const result: Record<string, any> = {};

    this.metrics.forEach((value, key) => {
      result[key] = {
        count: value.count,
        avgDuration: Math.round(value.totalDuration / value.count),
        maxDuration: value.maxDuration,
      };
    });

    return result;
  }

  reset(): void {
    this.metrics.clear();
  }
}

export const queryMetrics = new QueryMetrics();

/**
 * Prisma middleware to collect query metrics
 */
export const queryMetricsCollector: Prisma.Middleware = async (params, next) => {
  const start = Date.now();

  try {
    const result = await next(params);
    const duration = Date.now() - start;

    if (params.model) {
      queryMetrics.record(params.model, params.action, duration);
    }

    return result;
  } catch (error) {
    throw error;
  }
};
