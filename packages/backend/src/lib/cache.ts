import redis from '../config/redis.js';
import { logger } from '../utils/logger.js';

export interface CacheOptions {
  ttl?: number; // Time to live in seconds (default: 300 = 5 minutes)
  prefix?: string;
}

/**
 * Redis caching utility for database query results
 */
export class CacheService {
  private static readonly DEFAULT_TTL = 300; // 5 minutes

  /**
   * Get cached value
   */
  static async get<T>(key: string, prefix = ''): Promise<T | null> {
    try {
      const fullKey = prefix ? `${prefix}:${key}` : key;
      const cached = await redis.get(fullKey);

      if (!cached) {
        return null;
      }

      return JSON.parse(cached) as T;
    } catch (error) {
      logger.error('Cache get error', { error, key, prefix });
      return null;
    }
  }

  /**
   * Set cached value
   */
  static async set(
    key: string,
    value: any,
    options: CacheOptions = {}
  ): Promise<void> {
    try {
      const { ttl = this.DEFAULT_TTL, prefix = '' } = options;
      const fullKey = prefix ? `${prefix}:${key}` : key;

      await redis.setEx(fullKey, ttl, JSON.stringify(value));
    } catch (error) {
      logger.error('Cache set error', { error, key, prefix });
    }
  }

  /**
   * Delete cached value
   */
  static async del(key: string, prefix = ''): Promise<void> {
    try {
      const fullKey = prefix ? `${prefix}:${key}` : key;
      await redis.del(fullKey);
    } catch (error) {
      logger.error('Cache delete error', { error, key, prefix });
    }
  }

  /**
   * Delete multiple keys by pattern
   */
  static async delPattern(pattern: string): Promise<void> {
    try {
      const keys = await redis.keys(pattern);
      if (keys.length > 0) {
        await redis.del(keys);
      }
    } catch (error) {
      logger.error('Cache delete pattern error', { error, pattern });
    }
  }

  /**
   * Wrap a function with caching
   */
  static async wrap<T>(
    key: string,
    fn: () => Promise<T>,
    options: CacheOptions = {}
  ): Promise<T> {
    const { prefix = '' } = options;

    // Try to get from cache
    const cached = await this.get<T>(key, prefix);
    if (cached !== null) {
      return cached;
    }

    // Execute function and cache result
    const result = await fn();
    await this.set(key, result, options);

    return result;
  }
}

/**
 * Cache keys for different data types
 */
export const CacheKeys = {
  user: (userId: string) => `user:${userId}`,
  userProfile: (userId: string) => `user:profile:${userId}`,
  server: (serverId: string) => `server:${serverId}`,
  serverMembers: (serverId: string) => `server:members:${serverId}`,
  serverChannels: (serverId: string) => `server:channels:${serverId}`,
  channel: (channelId: string) => `channel:${channelId}`,
  serverMember: (serverId: string, userId: string) => `server:member:${serverId}:${userId}`,
};

/**
 * Cache prefixes for bulk operations
 */
export const CachePrefixes = {
  USER: 'user',
  SERVER: 'server',
  CHANNEL: 'channel',
  MESSAGE: 'message',
};
