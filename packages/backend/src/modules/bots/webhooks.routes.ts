import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { webhookLimiter } from '../../middleware/rate-limit.js';
import * as webhooksController from './webhooks.controller.js';

const router = Router();

// Webhook management routes (authenticated)
router.post('/', authenticate, webhooksController.createWebhook);
router.get('/:id', authenticate, webhooksController.getWebhook);
router.get('/:id/logs', authenticate, webhooksController.getWebhookLogs);
router.patch('/:id', authenticate, webhooksController.updateWebhook);
router.delete('/:id', authenticate, webhooksController.deleteWebhook);

// Webhook execution (no auth, uses token in URL, rate limited)
router.post('/:id/:token', webhookLimiter, webhooksController.executeWebhook);

export default router;
