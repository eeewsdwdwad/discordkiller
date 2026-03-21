# Subscription System Setup Guide

## Overview

Complete premium subscription system with Stripe integration for NEXUS Pro (€9.99/mo) and Pro+ (€14.99/mo) tiers.

## Implementation Summary

### Backend (1,167 lines of code)

**Files Created:**
- `packages/backend/src/modules/subscriptions/subscriptions.service.ts` - Core subscription logic
- `packages/backend/src/modules/subscriptions/subscriptions.controller.ts` - API endpoints
- `packages/backend/src/modules/subscriptions/subscriptions.routes.ts` - Route definitions
- `packages/backend/src/middleware/featureGating.ts` - Feature access control
- `packages/shared/src/validators/subscription.ts` - Input validation schemas

**Database Models:**
- `Subscription` - User subscription records
- `ServerBoost` - Server boost tracking
- Enums: `SubscriptionTier`, `SubscriptionStatus`

**API Endpoints:**
- `POST /api/subscriptions/checkout` - Create Stripe checkout session
- `GET /api/subscriptions/portal` - Get customer portal URL
- `GET /api/subscriptions/current` - Get current subscription
- `POST /api/subscriptions/cancel` - Cancel subscription
- `POST /api/subscriptions/webhooks/stripe` - Stripe webhook handler
- `POST /api/subscriptions/servers/:serverId/boost` - Boost a server
- `DELETE /api/subscriptions/servers/:serverId/boost` - Remove boost
- `GET /api/subscriptions/servers/:serverId/boosts` - Get server boosts

### Frontend

**Pages:**
- `SubscriptionPage.tsx` - Pricing table and subscription management
- `SubscriptionSuccessPage.tsx` - Post-checkout success page

**Components:**
- `ServerBoostModal.tsx` - Server boost management UI

**API Client:**
- `subscriptions-api.ts` - Frontend API wrapper

**Routes:**
- `/subscription` - Subscription management
- `/subscription/success` - Post-checkout redirect

## Stripe Configuration

### 1. Create Stripe Account
1. Go to https://stripe.com and create an account
2. Switch to Test Mode in the dashboard

### 2. Create Products

**NEXUS Pro:**
- Product Name: NEXUS Pro
- Price: €9.99/month
- Recurring: Monthly
- Copy the Price ID (starts with `price_`)

**NEXUS Pro+:**
- Product Name: NEXUS Pro+
- Price: €14.99/month
- Recurring: Monthly
- Copy the Price ID (starts with `price_`)

### 3. Get API Keys
1. Go to Developers > API Keys
2. Copy the Secret Key (starts with `sk_test_`)

### 4. Setup Webhook
1. Go to Developers > Webhooks
2. Click "Add endpoint"
3. Endpoint URL: `https://your-domain.com/api/subscriptions/webhooks/stripe`
4. Select events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Copy the Signing Secret (starts with `whsec_`)

### 5. Update Environment Variables

Edit `packages/backend/.env`:

```env
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_secret_here
STRIPE_PRO_PRICE_ID=price_pro_id_here
STRIPE_PRO_PLUS_PRICE_ID=price_pro_plus_id_here
```

## Feature Limits

### FREE Tier
- 100MB file uploads
- 720p video quality
- No custom emojis
- No animated avatar
- No profile themes
- No server boosts

### PRO Tier (€9.99/mo)
- 500MB file uploads
- 1080p video quality
- 100 custom emoji slots
- Animated avatar
- Profile themes
- HD streaming
- 2 server boosts

### PRO+ Tier (€14.99/mo)
- 2GB file uploads
- 4K video quality
- 500 custom emoji slots
- Animated avatar
- Profile themes
- HD streaming
- 5 server boosts

## Server Boost Levels

Boost levels based on active boosts:
- **Level 1** (1-2 boosts): 50 extra emoji slots, better audio, custom banner
- **Level 2** (3-6 boosts): 100 extra emoji slots, HD audio, animated icon
- **Level 3** (7+ boosts): 200 extra emoji slots, 4K audio, vanity URL

## Usage Examples

### Backend - Feature Gating

```typescript
import { requireFeature } from '../middleware/featureGating';

// Require animated avatar feature
router.post('/avatar', authenticate, requireFeature('animatedAvatar'), uploadHandler);

// Check file upload limit
import { checkFileUploadLimit } from '../middleware/featureGating';
router.post('/files', authenticate, checkFileUploadLimit, uploadHandler);
```

### Frontend - Check Subscription

```typescript
import { subscriptionsApi } from '../lib/subscriptions-api';

const subscription = await subscriptionsApi.getCurrentSubscription();
console.log(subscription.tier); // 'FREE', 'PRO', or 'PRO_PLUS'
console.log(subscription.features.fileUploadSize); // Size limit in bytes
```

### Frontend - Boost Server

```typescript
import ServerBoostModal from '../components/ServerBoostModal';

<ServerBoostModal
  serverId={serverId}
  serverName={serverName}
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
/>
```

## Testing

### Test Cards (Stripe Test Mode)

**Successful Payment:**
- Card: 4242 4242 4242 4242
- Expiry: Any future date
- CVC: Any 3 digits

**Payment Requires Authentication:**
- Card: 4000 0025 0000 3155

**Payment Declined:**
- Card: 4000 0000 0000 9995

### Test Webhook Locally

1. Install Stripe CLI: https://stripe.com/docs/stripe-cli
2. Login: `stripe login`
3. Forward webhooks: `stripe listen --forward-to localhost:3000/api/subscriptions/webhooks/stripe`
4. Use the webhook signing secret from the CLI output

## Database Migration

**Note:** The Prisma schema needs to be synchronized with your existing database. The subscription tables (`subscriptions` and `server_boosts`) have been added to the schema but may need manual migration if your database already has data.

To apply migrations:
```bash
cd packages/backend
npx prisma migrate dev --name add_subscriptions
npx prisma generate
```

## Security Considerations

1. Never commit real Stripe keys to version control
2. Always use test mode keys in development
3. Validate webhook signatures
4. Use HTTPS in production
5. Implement rate limiting on checkout endpoints
6. Log all subscription changes for audit trail

## Production Checklist

- [ ] Switch to Stripe live mode
- [ ] Update webhook endpoint to production URL
- [ ] Set production environment variables
- [ ] Test complete checkout flow
- [ ] Test webhook delivery
- [ ] Test subscription cancellation
- [ ] Test server boost functionality
- [ ] Monitor Stripe dashboard for errors
- [ ] Set up billing alerts
- [ ] Configure email notifications

## Troubleshooting

### Webhook Not Receiving Events
- Verify webhook URL is publicly accessible
- Check webhook signing secret matches
- Review Stripe dashboard webhook logs
- Ensure endpoint returns 200 status

### Checkout Session Fails
- Verify price IDs are correct
- Check Stripe API key is valid
- Ensure customer email is valid
- Review Stripe dashboard for errors

### Feature Gating Not Working
- Verify subscription status is ACTIVE
- Check feature limits configuration
- Ensure middleware is applied to routes
- Review subscription service logic

## Support

For issues or questions:
1. Check Stripe dashboard logs
2. Review application logs
3. Verify environment variables
4. Test with Stripe test cards
5. Use Stripe CLI for local webhook testing
