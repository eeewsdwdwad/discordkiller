import { createClient } from 'redis';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

const redis = createClient({
  url: env.REDIS_URL,
});

redis.on('error', (err) => logger.error('Redis client error', { error: err }));
redis.on('connect', () => logger.info('Redis client connected'));

export default redis;
