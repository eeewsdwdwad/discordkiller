import request from 'supertest';
import express, { Request, Response } from 'express';
import {
  createTierRateLimiter,
  createEndpointRateLimiter,
  createIpRateLimiter,
  SubscriptionTier,
  rateLimitHeaders,
} from '../../../middleware/advanced-rate-limit.js';

describe('Advanced Rate Limit Integration Tests', () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
  });

  describe('Tier-based rate limiting', () => {
    it('should enforce FREE tier limits', async () => {
      app.use((req: Request, res: Response, next) => {
        (req as any).user = {
          id: 'free-user',
          subscription: { tier: SubscriptionTier.FREE },
        };
        next();
      });

      app.use(createTierRateLimiter('test'));
      app.get('/test', (req, res) => res.json({ success: true }));

      // Make requests up to the limit
      for (let i = 0; i < 100; i++) {
        const response = await request(app).get('/test');
        expect(response.status).toBe(200);
      }

      // Next request should be rate limited
      const response = await request(app).get('/test');
      expect(response.status).toBe(429);
      expect(response.body.error).toBe('Too many requests');
    }, 30000);

    it('should enforce PRO tier limits', async () => {
      app.use((req: Request, res: Response, next) => {
        (req as any).user = {
          id: 'pro-user',
          subscription: { tier: SubscriptionTier.PRO },
        };
        next();
      });

      app.use(createTierRateLimiter('test'));
      app.get('/test', (req, res) => res.json({ success: true }));

      // PRO users should have 500 requests/minute
      for (let i = 0; i < 100; i++) {
        const response = await request(app).get('/test');
        expect(response.status).toBe(200);
      }
    }, 30000);
  });

  describe('Endpoint-specific rate limiting', () => {
    it('should enforce message send limits', async () => {
      app.use((req: Request, res: Response, next) => {
        (req as any).user = { id: 'user-123' };
        next();
      });

      app.use(createEndpointRateLimiter('messageSend'));
      app.post('/messages', (req, res) => res.json({ success: true }));

      // Should allow 5 requests per second
      for (let i = 0; i < 5; i++) {
        const response = await request(app).post('/messages');
        expect(response.status).toBe(200);
      }

      // 6th request should be rate limited
      const response = await request(app).post('/messages');
      expect(response.status).toBe(429);
    }, 10000);
  });

  describe('IP-based rate limiting', () => {
    it('should enforce IP limits', async () => {
      app.use(createIpRateLimiter(1000, 10));
      app.get('/test', (req, res) => res.json({ success: true }));

      // Make 10 requests
      for (let i = 0; i < 10; i++) {
        const response = await request(app).get('/test');
        expect(response.status).toBe(200);
      }

      // 11th request should be rate limited
      const response = await request(app).get('/test');
      expect(response.status).toBe(429);
      expect(response.body.error).toBe('Too many requests from this IP');
    }, 10000);
  });

  describe('Rate limit headers', () => {
    it('should include standard rate limit headers', async () => {
      app.use((req: Request, res: Response, next) => {
        (req as any).user = {
          id: 'user-123',
          subscription: { tier: SubscriptionTier.PRO },
        };
        next();
      });

      app.use(rateLimitHeaders);
      app.use(createTierRateLimiter('test'));
      app.get('/test', (req, res) => res.json({ success: true }));

      const response = await request(app).get('/test');

      expect(response.headers['x-ratelimit-tier']).toBe(SubscriptionTier.PRO);
      expect(response.headers['x-ratelimit-limit']).toBe('500');
      expect(response.headers['ratelimit-limit']).toBeDefined();
      expect(response.headers['ratelimit-remaining']).toBeDefined();
      expect(response.headers['ratelimit-reset']).toBeDefined();
    });
  });

  describe('Premium bypass', () => {
    it('should apply higher limits for PRO_PLUS users', async () => {
      app.use((req: Request, res: Response, next) => {
        (req as any).user = {
          id: 'premium-user',
          subscription: { tier: SubscriptionTier.PRO_PLUS },
        };
        next();
      });

      app.use(createTierRateLimiter('test'));
      app.get('/test', (req, res) => res.json({ success: true }));

      // PRO_PLUS users should have 1000 requests/minute
      for (let i = 0; i < 200; i++) {
        const response = await request(app).get('/test');
        expect(response.status).toBe(200);
      }
    }, 30000);
  });
});
