import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  createCheckoutSession,
  createPortalSession,
  getCurrentSubscription,
  cancelSubscription,
  handleStripeWebhook,
  boostServer,
  removeBoost,
  getServerBoosts,
} from './subscriptions.controller.js';
import express from 'express';

const router = Router();

// Webhook endpoint (must be before body parsing middleware)
router.post(
  '/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  handleStripeWebhook
);

// Protected subscription routes
router.post('/checkout', authenticate, createCheckoutSession);
router.get('/portal', authenticate, createPortalSession);
router.get('/current', authenticate, getCurrentSubscription);
router.post('/cancel', authenticate, cancelSubscription);

// Server boost routes
router.post('/servers/:serverId/boost', authenticate, boostServer);
router.delete('/servers/:serverId/boost', authenticate, removeBoost);
router.get('/servers/:serverId/boosts', authenticate, getServerBoosts);

export default router;
