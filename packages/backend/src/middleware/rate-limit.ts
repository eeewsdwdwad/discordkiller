import rateLimit from 'express-rate-limit';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: 'Too many authentication attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

export const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100,
  message: 'Too many requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

export const botApiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 50, // Stricter limit for bots
  message: 'Bot rate limit exceeded, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Use bot ID for rate limiting
    return (req as any).bot?.id || req.ip;
  },
});

export const webhookLimiter = rateLimit({
  windowMs: 1 * 1000, // 1 second
  max: 5, // 5 requests per second per webhook
  message: 'Webhook rate limit exceeded',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Rate limit per webhook ID
    return req.params.id || req.ip;
  },
});
