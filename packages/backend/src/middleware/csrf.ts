import { Request, Response, NextFunction } from 'express';
import csrf from 'csurf';
import { logger } from '../utils/logger.js';

/**
 * CSRF Protection Middleware
 *
 * Note: This API primarily uses JWT tokens in Authorization headers,
 * which are not vulnerable to CSRF attacks (browsers don't automatically
 * send Authorization headers in cross-site requests).
 *
 * However, we implement CSRF protection as a defense-in-depth measure
 * for any endpoints that might use cookies in the future.
 */

// Create CSRF protection middleware
const csrfProtection = csrf({
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  }
});

/**
 * CSRF middleware that exempts certain routes
 */
export const csrfMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Exempt health checks, metrics, webhooks, and auth endpoints from CSRF
  // Note: This middleware is mounted at /api/, so paths don't include /api prefix
  const exemptPaths = [
    '/health',
    '/metrics',
    '/subscriptions/webhooks',
    '/webhooks',
    '/auth',  // Auth endpoints use JWT, not vulnerable to CSRF
    '/csrf-token',  // CSRF token endpoint itself
  ];

  // Exempt GET, HEAD, OPTIONS (safe methods)
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // Check if path is exempt (using originalUrl to get full path)
  const fullPath = req.originalUrl.split('?')[0]; // Remove query string
  if (exemptPaths.some(path => fullPath.startsWith('/api' + path) || req.path.startsWith(path))) {
    return next();
  }

  // Exempt requests with JWT token in Authorization header
  // JWT tokens are not vulnerable to CSRF attacks because browsers
  // don't automatically send Authorization headers in cross-site requests
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return next();
  }

  // Apply CSRF protection for cookie-based authentication
  csrfProtection(req, res, (err) => {
    if (err) {
      logger.warn('CSRF validation failed', {
        path: req.path,
        method: req.method,
        ip: req.ip,
      });
      return res.status(403).json({
        error: 'Invalid CSRF token',
        code: 'CSRF_VALIDATION_FAILED'
      });
    }
    next();
  });
};

/**
 * Endpoint to get CSRF token
 */
export const getCsrfToken = (req: Request, res: Response) => {
  // Generate CSRF token
  csrfProtection(req, res, (err) => {
    if (err) {
      logger.error('Failed to generate CSRF token', { error: err });
      return res.status(500).json({ error: 'Failed to generate CSRF token' });
    }

    res.json({
      csrfToken: req.csrfToken(),
      message: 'CSRF token generated successfully'
    });
  });
};
