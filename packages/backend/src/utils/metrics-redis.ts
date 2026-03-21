import { createClient, RedisClientType } from 'redis';
import { redisOperationDuration, redisOperationsTotal } from '../utils/metrics.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

class MetricsRedisClient {
  private client: RedisClientType;

  constructor() {
    this.client = createClient({
      url: env.REDIS_URL,
    });

    this.client.on('error', (err) => {
      logger.error('Redis Client Error', { error: err });
    });

    this.client.on('connect', () => {
      logger.info('Redis Client Connected');
    });
  }

  async connect() {
    await this.client.connect();
  }

  async quit() {
    await this.client.quit();
  }

  async ping() {
    return this.trackOperation('ping', () => this.client.ping());
  }

  async get(key: string) {
    return this.trackOperation('get', () => this.client.get(key));
  }

  async set(key: string, value: string, options?: any) {
    return this.trackOperation('set', () => this.client.set(key, value, options));
  }

  async del(key: string) {
    return this.trackOperation('del', () => this.client.del(key));
  }

  async exists(key: string) {
    return this.trackOperation('exists', () => this.client.exists(key));
  }

  async expire(key: string, seconds: number) {
    return this.trackOperation('expire', () => this.client.expire(key, seconds));
  }

  async ttl(key: string) {
    return this.trackOperation('ttl', () => this.client.ttl(key));
  }

  async incr(key: string) {
    return this.trackOperation('incr', () => this.client.incr(key));
  }

  async decr(key: string) {
    return this.trackOperation('decr', () => this.client.decr(key));
  }

  async hGet(key: string, field: string) {
    return this.trackOperation('hget', () => this.client.hGet(key, field));
  }

  async hSet(key: string, field: string, value: string) {
    return this.trackOperation('hset', () => this.client.hSet(key, field, value));
  }

  async hGetAll(key: string) {
    return this.trackOperation('hgetall', () => this.client.hGetAll(key));
  }

  async hDel(key: string, field: string) {
    return this.trackOperation('hdel', () => this.client.hDel(key, field));
  }

  async sAdd(key: string, member: string) {
    return this.trackOperation('sadd', () => this.client.sAdd(key, member));
  }

  async sRem(key: string, member: string) {
    return this.trackOperation('srem', () => this.client.sRem(key, member));
  }

  async sMembers(key: string) {
    return this.trackOperation('smembers', () => this.client.sMembers(key));
  }

  async sIsMember(key: string, member: string) {
    return this.trackOperation('sismember', () => this.client.sIsMember(key, member));
  }

  private async trackOperation<T>(operation: string, fn: () => Promise<T>): Promise<T> {
    const start = Date.now();
    try {
      const result = await fn();
      const duration = (Date.now() - start) / 1000;
      redisOperationDuration.observe({ operation }, duration);
      redisOperationsTotal.inc({ operation, status: 'success' });
      return result;
    } catch (error) {
      const duration = (Date.now() - start) / 1000;
      redisOperationDuration.observe({ operation }, duration);
      redisOperationsTotal.inc({ operation, status: 'error' });
      throw error;
    }
  }
}

export default new MetricsRedisClient();
