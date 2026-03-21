import rateLimit, { RateLimitRequestHandler } from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { Request, Response, NextFunction } from 'express';
import { createClient } from 'redis';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { Counter, Histogram } from 'prom-client';

// Metrics
const rateLimitHits = new Counter({
  name: 'rate_limit_hits_total',
  help: 'Total number of rate limit hits',
  labelNames: ['tier', 'endpoint', 'limited'],
});

const rateLimitDuration = new Histogram({
  name: 'rate_limit_check_duration_seconds',
  help: 'Duration of rate limit checks',
  labelNames: ['tier'],
  buckets: [0.001, 0.005, 0.01, 0.05, 0.1],
});

// Redis client for rate limiting
const redisClient = createClient({
  url: env.REDIS_URL,
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        logger.error('Redis rate limit client: Too many reconnection attempts');
        return new Error('Too many retries');
      }
      return Math.min(retries * 100, 3000);
    },
  },
});

redisClient.on('error', (err) => {
  logger.error('Redis Rate Limit Client Error', { error: err });
});

redisClient.on('connect', () => {
  logger.info('Redis Rate Limit Client Connected');
});

// Connect Redis client
let redisConnected = false;
redisClient.connect().then(() => {
  redisConnected = true;
  logger.info('Redis rate limit store initialized');
}).catch((err) => {
  logger.error('Failed to connect Redis rate limit client', { error: err });
});

// Subscription tier enum
export enum SubscriptionTier {
  FREE = 'FREE',
  PRO = 'PRO',
  PRO_PLUS = 'PRO_PLUS',
}

// Rate limit configurations
export const RATE_LIMIT_CONFIG = {
  tiers: {
    [SubscriptionTier.FREE]: {
      windowMs: 60 * 1000, // 1 minute
      max: 100,
    },
    [SubscriptionTier.PRO]: {
      windowMs: 60 * 1000, // 1 minute
      max: 500,
    },
    [SubscriptionTier.PRO_PLUS]: {
      windowMs: 60 * 1000, // 1 minute
      max: 1000,
    },
  },
  endpoints: {
    messageSend: {
      windowMs: 1000, // 1 second
      max: 5,
    },
    fileUpload: {
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 10,
    },
    serverCreate: {
      windowMs: 24 * 60 * 60 * 1000, // 1 day
      max: 10,
    },
  },
};

/**
 * Get user subscription tier from request
 */
export const getUserTier = (req: Request): SubscriptionTier => {
  const user = (req as any).user;
  if (!user || !user.subscription) {
    return SubscriptionTier.FREE;
  }
  return user.subscription.tier as SubscriptionTier;
};

/**
 * Create Redis store for rate limiting
 */
const createRedisStore = (prefix: string) => {
  if (!redisConnected) {
    logger.warn('Redis not connected, falling back to memory store');
    return undefined;
  }

  return new RedisStore({
    // @ts-ignore - rate-limit-redis types are not perfect
    sendCommand: (...args: string[]) => redisClient.sendCommand(args),
    prefix: `rate-limit:${prefix}:`,
  });
};

/**
 * Create tier-based rate limiter
 */
export const createTierRateLimiter = (endpointName: string = 'api'): RateLimitRequestHandler => {
  return rateLimit({
    windowMs: 60 * 1000, // Default 1 minute
    max: async (req: Request) => {
      const tier = getUserTier(req);
      const config = RATE_LIMIT_CONFIG.tiers[tier];
      return config.max;
    },
    store: createRedisStore(`tier:${endpointName}`),
    keyGenerator: (req: Request) => {
      const user = (req as any).user;
      const userId = user?.id || req.ip || 'anonymous';
      const tier = getUserTier(req);
      return `${tier}:${userId}`;
    },
    handler: (req: Request, res: Response) => {
      const tier = getUserTier(req);
      rateLimitHits.inc({ tier, endpoint: endpointName, limited: 'true' });
      
      logger.warn('Rate limit exceeded', {
        tier,
        endpoint: endpointName,
        userId: (req as any).user?.id,
        ip: req.ip,
      });

      res.status(429).json({
        error: 'Too many requests',
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: res.getHeader('Retry-After'),
      });
    },
    skip: (req: Request) => {
      const start = Date.now();
      const tier = getUserTier(req);
      const skip = false; // Can add bypass logic here
      
      rateLimitDuration.observe({ tier }, (Date.now() - start) / 1000);
      rateLimitHits.inc({ tier, endpoint: endpointName, limited: 'false' });
      
      return skip;
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

/**
 * Create endpoint-specific rate limiter
 */
export const createEndpointRateLimiter = (
  endpointName: keyof typeof RATE_LIMIT_CONFIG.endpoints
): RateLimitRequestHandler => {
  const config = RATE_LIMIT_CONFIG.endpoints[endpointName];

  return rateLimit({
    windowMs: config.windowMs,
    max: config.max,
    store: createRedisStore(`endpoint:${endpointName}`),
    keyGenerator: (req: Request) => {
      const user = (req as any).user;
      const userId = user?.id || req.ip || 'anonymous';
      return `${endpointName}:${userId}`;
    },
    handler: (req: Request, res: Response) => {
      const tier = getUserTier(req);
      rateLimitHits.inc({ tier, endpoint: endpointName, limited: 'true' });
      
      logger.warn('Endpoint rate limit exceeded', {
        endpoint: endpointName,
        userId: (req as any).user?.id,
        ip: req.ip,
      });

      res.status(429).json({
        error: 'Too many requests',
        message: `Rate limit exceeded for ${endpointName}. Please try again later.`,
        retryAfter: res.getHeader('Retry-After'),
      });
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

/**
 * Create IP-based rate limiter
 */
export const createIpRateLimiter = (
  windowMs: number = 60 * 1000,
  max: number = 100
): RateLimitRequestHandler => {
  return rateLimit({
    windowMs,
    max,
    store: createRedisStore('ip'),
    keyGenerator: (req: Request) => {
      return req.ip || 'unknown';
    },
    handler: (req: Request, res: Response) => {
      rateLimitHits.inc({ tier: 'ip', endpoint: 'ip', limited: 'true' });
      
      logger.warn('IP rate limit exceeded', {
        ip: req.ip,
        path: req.path,
      });

      res.status(429).json({
        error: 'Too many requests from this IP',
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: res.getHeader('Retry-After'),
      });
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

/**
 * Create per-user rate limiter
 */
export const createUserRateLimiter = (
  windowMs: number = 60 * 1000,
  max: number = 100
): RateLimitRequestHandler => {
  return rateLimit({
    windowMs,
    max,
    store: createRedisStore('user'),
    keyGenerator: (req: Request) => {
      const user = (req as any).user;
      return user?.id || req.ip || 'anonymous';
    },
    handler: (req: Request, res: Response) => {
      const tier = getUserTier(req);
      rateLimitHits.inc({ tier, endpoint: 'user', limited: 'true' });
      
      logger.warn('User rate limit exceeded', {
        userId: (req as any).user?.id,
        ip: req.ip,
      });

      res.status(429).json({
        error: 'Too many requests',
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: res.getHeader('Retry-After'),
      });
    },
    skip: (req: Request) => {
      // Skip rate limiting for premium users if configured
      const user = (req as any).user;
      if (user?.subscription?.tier === SubscriptionTier.PRO_PLUS) {
        // Pro+ users get higher limits, not complete bypass
        return false;
      }
      return false;
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

/**
 * Middleware to add enhanced rate limit headers
 */
export const rateLimitHeaders = (req: Request, res: Response, next: NextFunction) => {
  const tier = getUserTier(req);
  const config = RATE_LIMIT_CONFIG.tiers[tier];
  
  // Add custom headers
  res.setHeader('X-RateLimit-Tier', tier);
  res.setHeader('X-RateLimit-Limit', config.max.toString());
  
  next();
};

/**
 * Premium bypass middleware - allows premium users to skip certain rate limits
 */
export const premiumBypass = (req: Request, res: Response, next: NextFunction) => {
  const user = (req as any).user;
  
  if (user?.subscription?.tier === SubscriptionTier.PRO_PLUS) {
    // Mark request as premium for downstream middleware
    (req as any).isPremium = true;
    logger.debug('Premium bypass applied', { userId: user.id });
  }
  
  next();
};

/**
 * Get rate limit stats for monitoring
 */
export const getRateLimitStats = async (userId: string): Promise<{
  tier: SubscriptionTier;
  limits: Record<string, { limit: number; remaining: number; reset: number }>;
}> => {
  const tier = SubscriptionTier.FREE; // This would come from DB in real implementation
  const config = RATE_LIMIT_CONFIG.tiers[tier];
  
  return {
    tier,
    limits: {
      general: {
        limit: config.max,
        remaining: config.max, // Would query Redis for actual value
        reset: Date.now() + config.windowMs,
      },
    },
  };
};

/**
 * Clear rate limit for a user (admin function)
 */
export const clearUserRateLimit = async (userId: string): Promise<void> => {
  if (!redisConnected) {
    logger.warn('Redis not connected, cannot clear rate limit');
    return;
  }

  try {
    const keys = await redisClient.keys(`rate-limit:*:*:${userId}`);
    if (keys.length > 0) {
      await redisClient.del(keys);
      logger.info('Cleared rate limits for user', { userId, keysCleared: keys.length });
    }
  } catch (error) {
    logger.error('Failed to clear rate limits', { userId, error });
    throw error;
  }
};

/**
 * Export Redis client for testing
 */
export { redisClient };
