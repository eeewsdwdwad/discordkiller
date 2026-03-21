import { Request, Response } from 'express';
import { AuthRequest } from '../../middleware/auth.js';
import { subscriptionService } from './subscriptions.service.js';
import Stripe from 'stripe';
import { logger } from '../../utils/logger.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
});

export const createCheckoutSession = async (req: AuthRequest, res: Response) => {
  try {
    const { tier } = req.body;

    if (!tier || !['PRO', 'PRO_PLUS'].includes(tier)) {
      return res.status(400).json({ error: 'Invalid subscription tier' });
    }

    const result = await subscriptionService.createCheckoutSession(req.user!.userId, tier);
    res.json(result);
  } catch (error: any) {
    logger.error('Create checkout session error:', {
      error,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: error.message || 'Failed to create checkout session' });
  }
};

export const createPortalSession = async (req: AuthRequest, res: Response) => {
  try {
    const result = await subscriptionService.createPortalSession(req.user!.userId);
    res.json(result);
  } catch (error: any) {
    logger.error('Create portal session error:', {
      error,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: error.message || 'Failed to create portal session' });
  }
};

export const getCurrentSubscription = async (req: AuthRequest, res: Response) => {
  try {
    const subscription = await subscriptionService.getSubscriptionStatus(req.user!.userId);
    res.json(subscription);
  } catch (error) {
    logger.error('Get subscription error:', {
      error,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get subscription' });
  }
};

export const cancelSubscription = async (req: AuthRequest, res: Response) => {
  try {
    const result = await subscriptionService.cancelSubscription(req.user!.userId);
    res.json(result);
  } catch (error: any) {
    logger.error('Cancel subscription error:', {
      error,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: error.message || 'Failed to cancel subscription' });
  }
};

export const handleStripeWebhook = async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'];

  if (!sig) {
    return res.status(400).json({ error: 'Missing stripe signature' });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error: any) {
    logger.error('Webhook signature verification failed:', { error });
    return res.status(400).json({ error: `Webhook Error: ${error.message}` });
  }

  try {
    await subscriptionService.handleWebhook(event);
    res.json({ received: true });
  } catch (error) {
    logger.error('Webhook handler error:', { error, eventType: event.type });
    res.status(500).json({ error: 'Webhook handler failed' });
  }
};

// Server Boost Endpoints
export const boostServer = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.params;

    const boost = await subscriptionService.boostServer(req.user!.userId, serverId);
    res.json(boost);
  } catch (error: any) {
    logger.error('Boost server error:', {
      error,
      userId: req.user?.userId,
      serverId: req.params.serverId,
    });
    res.status(400).json({ error: error.message || 'Failed to boost server' });
  }
};

export const removeBoost = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.params;

    const result = await subscriptionService.removeBoost(req.user!.userId, serverId);
    res.json(result);
  } catch (error: any) {
    logger.error('Remove boost error:', {
      error,
      userId: req.user?.userId,
      serverId: req.params.serverId,
    });
    res.status(400).json({ error: error.message || 'Failed to remove boost' });
  }
};

export const getServerBoosts = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.params;

    const boosts = await subscriptionService.getServerBoosts(serverId);
    const level = await subscriptionService.getServerBoostLevel(serverId);

    res.json({
      boosts,
      level,
      count: boosts.length,
    });
  } catch (error) {
    logger.error('Get server boosts error:', {
      error,
      serverId: req.params.serverId,
    });
    res.status(500).json({ error: 'Failed to get server boosts' });
  }
};
