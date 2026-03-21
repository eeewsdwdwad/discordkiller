import { z } from 'zod';
import { config } from 'dotenv';

// Load .env file
config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3000'),
  DATABASE_URL: z.string(),
  REDIS_URL: z.string(),
  JWT_SECRET: z.string().min(32).refine(
    (val) => !val.includes('dev-secret') && !val.includes('change'),
    { message: 'JWT_SECRET must be changed from default value' }
  ),
  JWT_REFRESH_SECRET: z.string().min(32).refine(
    (val) => !val.includes('dev-secret') && !val.includes('change'),
    { message: 'JWT_REFRESH_SECRET must be changed from default value' }
  ),
  JWT_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  MAX_FILE_SIZE: z.string().default('10485760'),
  UPLOAD_DIR: z.string().default('./uploads'),
  SPOTIFY_CLIENT_ID: z.string().optional(),
  SPOTIFY_CLIENT_SECRET: z.string().optional(),
  ADMIN_EMAILS: z.string().optional(),
  MEILISEARCH_HOST: z.string().optional(),
  MEILISEARCH_API_KEY: z.string().optional(),
});

export const env = envSchema.parse(process.env);
