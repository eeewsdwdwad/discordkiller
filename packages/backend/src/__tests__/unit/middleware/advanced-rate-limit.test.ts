import { Request, Response } from 'express';
import { jest } from '@jest/globals';
import {
  SubscriptionTier,
  getUserTier,
  RATE_LIMIT_CONFIG,
  rateLimitHeaders,
  premiumBypass,
} from '../../../middleware/advanced-rate-limit.js';

describe('Advanced Rate Limit Middleware', () => {
  describe('getUserTier', () => {
    it('should return FREE tier for users without subscription', () => {
      const req = {
        user: {},
      } as any;

      const tier = getUserTier(req);
      expect(tier).toBe(SubscriptionTier.FREE);
    });

    it('should return FREE tier for unauthenticated requests', () => {
      const req = {} as any;

      const tier = getUserTier(req);
      expect(tier).toBe(SubscriptionTier.FREE);
    });

    it('should return correct tier for PRO users', () => {
      const req = {
        user: {
          subscription: {
            tier: SubscriptionTier.PRO,
          },
        },
      } as any;

      const tier = getUserTier(req);
      expect(tier).toBe(SubscriptionTier.PRO);
    });

    it('should return correct tier for PRO_PLUS users', () => {
      const req = {
        user: {
          subscription: {
            tier: SubscriptionTier.PRO_PLUS,
          },
        },
      } as any;

      const tier = getUserTier(req);
      expect(tier).toBe(SubscriptionTier.PRO_PLUS);
    });
  });

  describe('RATE_LIMIT_CONFIG', () => {
    it('should have correct tier limits', () => {
      expect(RATE_LIMIT_CONFIG.tiers[SubscriptionTier.FREE].max).toBe(100);
      expect(RATE_LIMIT_CONFIG.tiers[SubscriptionTier.PRO].max).toBe(500);
      expect(RATE_LIMIT_CONFIG.tiers[SubscriptionTier.PRO_PLUS].max).toBe(1000);
    });

    it('should have correct endpoint limits', () => {
      expect(RATE_LIMIT_CONFIG.endpoints.messageSend.max).toBe(5);
      expect(RATE_LIMIT_CONFIG.endpoints.messageSend.windowMs).toBe(1000);

      expect(RATE_LIMIT_CONFIG.endpoints.fileUpload.max).toBe(10);
      expect(RATE_LIMIT_CONFIG.endpoints.fileUpload.windowMs).toBe(60 * 60 * 1000);

      expect(RATE_LIMIT_CONFIG.endpoints.serverCreate.max).toBe(10);
      expect(RATE_LIMIT_CONFIG.endpoints.serverCreate.windowMs).toBe(24 * 60 * 60 * 1000);
    });
  });

  describe('rateLimitHeaders', () => {
    it('should add rate limit headers', () => {
      const req = {
        user: {
          subscription: {
            tier: SubscriptionTier.PRO,
          },
        },
      } as any;

      const res = {
        setHeader: jest.fn(),
      } as any;

      const next = jest.fn();

      rateLimitHeaders(req, res, next);

      expect(res.setHeader).toHaveBeenCalledWith('X-RateLimit-Tier', SubscriptionTier.PRO);
      expect(res.setHeader).toHaveBeenCalledWith('X-RateLimit-Limit', '500');
      expect(next).toHaveBeenCalled();
    });
  });

  describe('premiumBypass', () => {
    it('should mark PRO_PLUS users as premium', () => {
      const req = {
        user: {
          id: 'user-123',
          subscription: {
            tier: SubscriptionTier.PRO_PLUS,
          },
        },
      } as any;

      const res = {} as any;
      const next = jest.fn();

      premiumBypass(req, res, next);

      expect((req as any).isPremium).toBe(true);
      expect(next).toHaveBeenCalled();
    });

    it('should not mark FREE users as premium', () => {
      const req = {
        user: {
          id: 'user-123',
          subscription: {
            tier: SubscriptionTier.FREE,
          },
        },
      } as any;

      const res = {} as any;
      const next = jest.fn();

      premiumBypass(req, res, next);

      expect((req as any).isPremium).toBeUndefined();
      expect(next).toHaveBeenCalled();
    });
  });
});
