import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import csrf from 'csurf';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { authLimiter, apiLimiter, botApiLimiter, webhookLimiter } from './middleware/rate-limit.js';
import { createTierRateLimiter, createIpRateLimiter, rateLimitHeaders } from './middleware/advanced-rate-limit.js';
import { correlationIdMiddleware } from './middleware/correlation.js';
import { requestLogger } from './middleware/requestLogger.js';
import { metricsMiddleware } from './middleware/metrics.middleware.js';
import { swaggerOptions } from './docs/swagger.config.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import serversRoutes from './modules/servers/servers.routes.js';
import channelsRoutes from './modules/channels/channels.routes.js';
import messagesRoutes from './modules/messages/messages.routes.js';
import notificationsRoutes from './modules/notifications/notifications.routes.js';
import voiceRoutes from './modules/voice/voice.routes.js';
import filesRoutes from './modules/files/files.routes.js';
import reactionsRoutes from './modules/reactions/reactions.routes.js';
import automodRoutes from './modules/automod/automod.routes.js';
import encryptionRoutes from './modules/encryption/encryption.routes.js';
import discoveryRoutes from './modules/discovery/discovery.routes.js';
import subscriptionsRoutes from './modules/subscriptions/subscriptions.routes.js';
import emojisRoutes from './modules/emojis/emojis.routes.js';
import twofaRoutes from './modules/2fa/twofa.routes.js';
import threadsRoutes from './modules/threads/threads.routes.js';
import friendsRoutes from './modules/friends/friends.routes.js';
import forumsRoutes from './modules/forums/forums.routes.js';
import eventsRoutes from './modules/events/events.routes.js';
import foldersRoutes from './modules/folders/folders.routes.js';
import searchRoutes from './modules/search/search.routes.js';
import activitiesRoutes from './modules/activities/activities.routes.js';
import badgesRoutes from './modules/badges/badges.routes.js';
import dmsRoutes from './modules/dms/dms.routes.js';
import pinsRoutes from './modules/pins/pins.routes.js';
import templatesRoutes from './modules/templates/templates.routes.js';
import videosRoutes from './modules/videos/videos.routes.js';
import botsRoutes from './modules/bots/bots.routes.js';
import botApiRoutes from './modules/bots/botApi.routes.js';
import webhooksRoutes from './modules/bots/webhooks.routes.js';
import adminRoutes from './modules/admin/admin.routes.js';
import feedRoutes from './modules/feed/feed.routes.js';
import queryMetricsRoutes from './routes/metrics.routes.js';
import healthRoutes from './routes/health.routes.js';
import rateLimitRoutes from './routes/rate-limit.routes.js';
import csrfRoutes from './routes/csrf.routes.js';
import { csrfMiddleware } from './middleware/csrf.js';
import { logger } from './utils/logger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

// Initialize Swagger documentation
const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      frameSrc: ["'self'", "https://www.youtube.com", "https://player.vimeo.com", "https://player.twitch.tv", "https://clips.twitch.tv"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true,
}));

// Stripe webhook needs raw body (before JSON parsing)
app.use('/api/subscriptions/webhooks/stripe', express.raw({ type: 'application/json' }));

// Body parsing with size limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parser (required for CSRF)
app.use(cookieParser());

// Logging middleware
app.use(correlationIdMiddleware);
app.use(requestLogger);

// Metrics middleware (before routes)
app.use(metricsMiddleware);

// Health and metrics endpoints (no auth required)
app.use('/', healthRoutes);
app.use('/api', healthRoutes); // Also mount at /api for consistency
app.use('/api/metrics', queryMetricsRoutes);

// Swagger API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'NEXUS API Documentation',
}));

// IP-based rate limiting (first line of defense)
app.use('/api/', createIpRateLimiter(60 * 1000, 200));

// Rate limiting on auth endpoints
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Add rate limit headers to all API requests
app.use('/api/', rateLimitHeaders);

// Tier-based rate limiting (after authentication)
app.use('/api/', createTierRateLimiter('api'));

// CSRF protection (applied to state-changing operations)
// Note: JWT-based APIs are not vulnerable to CSRF, but we add this as defense-in-depth
app.use('/api/', csrfMiddleware);

// CSRF token endpoint
app.use('/api', csrfRoutes);

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/2fa', twofaRoutes);
app.use('/api/rate-limits', rateLimitRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/servers', serversRoutes);
app.use('/api/servers', channelsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/messages', reactionsRoutes);
app.use('/api', pinsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/files', filesRoutes);
app.use('/api', automodRoutes);
app.use('/api', encryptionRoutes);
app.use('/api', threadsRoutes);
app.use('/api/discovery', discoveryRoutes);
app.use('/api/subscriptions', subscriptionsRoutes);
app.use('/api', emojisRoutes);
app.use('/api/friends', friendsRoutes);
app.use('/api/forums', forumsRoutes);
app.use('/api', eventsRoutes);
app.use('/api/folders', foldersRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/badges', badgesRoutes);
app.use('/api', activitiesRoutes);
app.use('/api/dms', dmsRoutes);
app.use('/api/feed', feedRoutes);
app.use('/api/templates', templatesRoutes);
app.use('/api/videos', videosRoutes);

// Bot API routes
app.use('/api/bots', botsRoutes);
app.use('/api/v1', botApiLimiter, botApiRoutes);
app.use('/api/webhooks', webhooksRoutes);

// Admin routes
app.use('/api/admin', adminRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

export default app;
