import Stripe from 'stripe';
import prisma from '../../config/database.js';
import { SubscriptionTier, SubscriptionStatus } from '@prisma/client';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
});

export const SUBSCRIPTION_PRICES = {
  PRO: process.env.STRIPE_PRO_PRICE_ID!,
  PRO_PLUS: process.env.STRIPE_PRO_PLUS_PRICE_ID!,
};

export const FEATURE_LIMITS = {
  FREE: {
    fileUploadSize: 100 * 1024 * 1024, // 100MB
    videoQuality: '720p',
    customEmojiSlots: 0,
    animatedAvatar: false,
    profileThemes: false,
    hdStreaming: false,
    serverBoosts: 0,
  },
  PRO: {
    fileUploadSize: 500 * 1024 * 1024, // 500MB
    videoQuality: '1080p',
    customEmojiSlots: 100,
    animatedAvatar: true,
    profileThemes: true,
    hdStreaming: true,
    serverBoosts: 2,
  },
  PRO_PLUS: {
    fileUploadSize: 2 * 1024 * 1024 * 1024, // 2GB
    videoQuality: '4K',
    customEmojiSlots: 500,
    animatedAvatar: true,
    profileThemes: true,
    hdStreaming: true,
    serverBoosts: 5,
  },
};

export class SubscriptionService {
  async createCheckoutSession(userId: string, tier: 'PRO' | 'PRO_PLUS') {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { Subscription: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Check if user already has an active subscription
    if (user.Subscription && user.Subscription.status === 'ACTIVE') {
      throw new Error('User already has an active subscription');
    }

    let customerId = user.Subscription?.stripeCustomerId;

    // Create Stripe customer if doesn't exist
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          userId: user.id,
        },
      });
      customerId = customer.id;
    }

    const priceId = tier === 'PRO' ? SUBSCRIPTION_PRICES.PRO : SUBSCRIPTION_PRICES.PRO_PLUS;

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${process.env.FRONTEND_URL}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/subscription`,
      metadata: {
        userId: user.id,
        tier,
      },
    });

    // Create or update subscription record
    await prisma.subscription.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        tier: tier as SubscriptionTier,
        stripeCustomerId: customerId,
        status: 'UNPAID' as SubscriptionStatus,
      },
      update: {
        tier: tier as SubscriptionTier,
        stripeCustomerId: customerId,
        status: 'UNPAID' as SubscriptionStatus,
      },
    });

    return { sessionId: session.id, url: session.url };
  }

  async createPortalSession(userId: string) {
    const subscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription) {
      throw new Error('No subscription found');
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: `${process.env.FRONTEND_URL}/subscription`,
    });

    return { url: session.url };
  }

  async getSubscriptionStatus(userId: string) {
    const subscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription) {
      return {
        tier: 'FREE' as SubscriptionTier,
        status: 'ACTIVE' as SubscriptionStatus,
        features: FEATURE_LIMITS.FREE,
      };
    }

    return {
      ...subscription,
      features: FEATURE_LIMITS[subscription.tier],
    };
  }

  async cancelSubscription(userId: string) {
    const subscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription || !subscription.stripeSubscriptionId) {
      throw new Error('No active subscription found');
    }

    await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      cancel_at_period_end: true,
    });

    await prisma.subscription.update({
      where: { userId },
      data: {
        cancelAtPeriodEnd: true,
      },
    });

    return { message: 'Subscription will be canceled at period end' };
  }

  async handleWebhook(event: Stripe.Event) {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdate(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case 'invoice.payment_succeeded':
        await this.handlePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await this.handlePaymentFailed(event.data.object as Stripe.Invoice);
        break;
    }
  }

  private async handleSubscriptionUpdate(subscription: Stripe.Subscription) {
    const userId = subscription.metadata.userId;
    if (!userId) return;

    const tier = subscription.metadata.tier as SubscriptionTier;
    const status = this.mapStripeStatus(subscription.status);

    await prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        tier,
        stripeCustomerId: subscription.customer as string,
        stripeSubscriptionId: subscription.id,
        status,
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      },
      update: {
        tier,
        stripeSubscriptionId: subscription.id,
        status,
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      },
    });
  }

  private async handleSubscriptionDeleted(subscription: Stripe.Subscription) {
    const userId = subscription.metadata.userId;
    if (!userId) return;

    await prisma.subscription.update({
      where: { userId },
      data: {
        tier: 'FREE',
        status: 'CANCELED',
        stripeSubscriptionId: null,
      },
    });
  }

  private async handlePaymentSucceeded(invoice: Stripe.Invoice) {
    if (!invoice.subscription) return;

    const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
    await this.handleSubscriptionUpdate(subscription);
  }

  private async handlePaymentFailed(invoice: Stripe.Invoice) {
    if (!invoice.subscription) return;

    const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
    const userId = subscription.metadata.userId;
    if (!userId) return;

    await prisma.subscription.update({
      where: { userId },
      data: {
        status: 'PAST_DUE',
      },
    });
  }

  private mapStripeStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
    switch (status) {
      case 'active':
        return 'ACTIVE';
      case 'canceled':
        return 'CANCELED';
      case 'past_due':
        return 'PAST_DUE';
      case 'unpaid':
        return 'UNPAID';
      default:
        return 'ACTIVE';
    }
  }

  async checkFeatureAccess(userId: string, feature: keyof typeof FEATURE_LIMITS.FREE): Promise<boolean> {
    const subscription = await this.getSubscriptionStatus(userId);
    return subscription.features[feature] !== false && subscription.features[feature] !== 0;
  }

  async getFeatureLimit(userId: string, feature: keyof typeof FEATURE_LIMITS.FREE) {
    const subscription = await this.getSubscriptionStatus(userId);
    return subscription.features[feature];
  }

  // Server Boost Methods
  async boostServer(userId: string, serverId: string) {
    const subscription = await this.getSubscriptionStatus(userId);

    if (subscription.tier === 'FREE') {
      throw new Error('Server boosts require a premium subscription');
    }

    const userBoosts = await prisma.serverBoost.count({
      where: {
        userId,
        expiresAt: { gte: new Date() },
      },
    });

    const maxBoosts = subscription.features.serverBoosts as number;
    if (userBoosts >= maxBoosts) {
      throw new Error(`You can only boost ${maxBoosts} servers with your current plan`);
    }

    // Check if server is already boosted by this user
    const existingBoost = await prisma.serverBoost.findFirst({
      where: {
        userId,
        serverId,
        expiresAt: { gte: new Date() },
      },
    });

    if (existingBoost) {
      throw new Error('You have already boosted this server');
    }

    // Create boost (expires when subscription ends)
    const boost = await prisma.serverBoost.create({
      data: {
        userId,
        serverId,
        expiresAt: subscription.currentPeriodEnd || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    return boost;
  }

  async removeBoost(userId: string, serverId: string) {
    const boost = await prisma.serverBoost.findFirst({
      where: {
        userId,
        serverId,
        expiresAt: { gte: new Date() },
      },
    });

    if (!boost) {
      throw new Error('No active boost found for this server');
    }

    await prisma.serverBoost.delete({
      where: { id: boost.id },
    });

    return { message: 'Boost removed successfully' };
  }

  async getServerBoostLevel(serverId: string) {
    const activeBoosts = await prisma.serverBoost.count({
      where: {
        serverId,
        expiresAt: { gte: new Date() },
      },
    });

    // Boost levels: 1-2 boosts = Level 1, 3-6 = Level 2, 7+ = Level 3
    if (activeBoosts >= 7) return 3;
    if (activeBoosts >= 3) return 2;
    if (activeBoosts >= 1) return 1;
    return 0;
  }

  async getServerBoosts(serverId: string) {
    return prisma.serverBoost.findMany({
      where: {
        serverId,
        expiresAt: { gte: new Date() },
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });
  }
}

export const subscriptionService = new SubscriptionService();
