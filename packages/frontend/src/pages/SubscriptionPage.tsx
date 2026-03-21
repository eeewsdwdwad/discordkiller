import { useState, useEffect } from 'react';
import { subscriptionsApi, Subscription } from '../lib/subscriptions-api';
import { SettingsPageSkeleton } from '../components/SkeletonLoader';
import { Check, Crown, Zap, X } from 'lucide-react';

const PRICING_TIERS = [
  {
    name: 'Free',
    tier: 'FREE' as const,
    price: '€0',
    period: 'forever',
    features: [
      '100MB file uploads',
      '720p video quality',
      'Standard voice quality',
      'Basic features',
    ],
    limitations: [
      'No custom emojis',
      'No animated avatar',
      'No profile themes',
      'No server boosts',
    ],
  },
  {
    name: 'NEXUS Pro',
    tier: 'PRO' as const,
    price: '€9.99',
    period: 'per month',
    popular: true,
    features: [
      '500MB file uploads',
      '1080p video quality',
      'HD voice streaming',
      '100 custom emoji slots',
      'Animated avatar',
      'Profile themes',
      '2 server boosts',
    ],
    limitations: [],
  },
  {
    name: 'NEXUS Pro+',
    tier: 'PRO_PLUS' as const,
    price: '€14.99',
    period: 'per month',
    features: [
      '2GB file uploads',
      '4K video quality',
      'HD voice streaming',
      '500 custom emoji slots',
      'Animated avatar',
      'Profile themes',
      '5 server boosts',
      'Priority support',
    ],
    limitations: [],
  },
];

export default function SubscriptionPage() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingTier, setProcessingTier] = useState<string | null>(null);

  useEffect(() => {
    loadSubscription();
  }, []);

  const loadSubscription = async () => {
    try {
      const data = await subscriptionsApi.getCurrentSubscription();
      setSubscription(data);
    } catch (error) {
      console.error('Failed to load subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (tier: 'PRO' | 'PRO_PLUS') => {
    try {
      setProcessingTier(tier);
      const { url } = await subscriptionsApi.createCheckoutSession(tier);
      window.location.href = url;
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to start checkout');
      setProcessingTier(null);
    }
  };

  const handleManageSubscription = async () => {
    try {
      const { url } = await subscriptionsApi.getPortalUrl();
      window.location.href = url;
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to open billing portal');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <SettingsPageSkeleton />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-text-primary mb-4">
            Choose Your Plan
          </h1>
          <p className="text-text-secondary text-lg">
            Unlock premium features and boost your experience
          </p>
          {subscription && subscription.tier !== 'FREE' && (
            <div className="mt-4">
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-full">
                <Crown className="w-4 h-4" />
                Current Plan: {subscription.tier.replace('_', ' ')}
              </span>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {PRICING_TIERS.map((tier) => {
            const isCurrentTier = subscription?.tier === tier.tier;
            const canUpgrade = tier.tier !== 'FREE' && subscription?.tier === 'FREE';

            return (
              <div
                key={tier.tier}
                className={`relative bg-background-secondary rounded-lg p-8 ${
                  tier.popular ? 'ring-2 ring-primary-500' : ''
                }`}
              >
                {tier.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-primary-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-text-primary mb-2">
                    {tier.name}
                  </h3>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold text-text-primary">
                      {tier.price}
                    </span>
                    <span className="text-text-secondary">/{tier.period}</span>
                  </div>
                </div>

                <ul className="space-y-3 mb-8">
                  {tier.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-success-500 flex-shrink-0 mt-0.5" />
                      <span className="text-text-secondary">{feature}</span>
                    </li>
                  ))}
                  {tier.limitations.map((limitation, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <X className="w-5 h-5 text-text-muted flex-shrink-0 mt-0.5" />
                      <span className="text-text-muted">{limitation}</span>
                    </li>
                  ))}
                </ul>

                {isCurrentTier ? (
                  <button
                    disabled
                    className="w-full py-3 px-4 bg-background-tertiary text-text-muted rounded-lg font-semibold cursor-not-allowed"
                  >
                    Current Plan
                  </button>
                ) : canUpgrade ? (
                  <button
                    onClick={() => handleUpgrade(tier.tier as 'PRO' | 'PRO_PLUS')}
                    disabled={processingTier === tier.tier}
                    className="w-full py-3 px-4 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-semibold transition disabled:opacity-50"
                  >
                    {processingTier === tier.tier ? 'Processing...' : 'Upgrade Now'}
                  </button>
                ) : tier.tier === 'FREE' ? (
                  <button
                    disabled
                    className="w-full py-3 px-4 bg-background-tertiary text-text-muted rounded-lg font-semibold cursor-not-allowed"
                  >
                    Free Forever
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>

        {subscription && subscription.tier !== 'FREE' && (
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold text-white mb-4">
              Subscription Management
            </h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300">
                  Status:{' '}
                  <span
                    className={`font-semibold ${
                      subscription.status === 'ACTIVE'
                        ? 'text-green-500'
                        : 'text-yellow-500'
                    }`}
                  >
                    {subscription.status}
                  </span>
                </p>
                {subscription.currentPeriodEnd && (
                  <p className="text-gray-400 text-sm mt-1">
                    {subscription.cancelAtPeriodEnd
                      ? 'Cancels on: '
                      : 'Renews on: '}
                    {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                  </p>
                )}
              </div>
              <button
                onClick={handleManageSubscription}
                className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
              >
                Manage Subscription
              </button>
            </div>
          </div>
        )}

        <div className="mt-12 bg-gray-800 rounded-lg p-6">
          <div className="flex items-start gap-4">
            <Zap className="w-6 h-6 text-yellow-500 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Server Boosts
              </h3>
              <p className="text-gray-400">
                Use your server boosts to unlock enhanced features for your favorite
                servers. Boosted servers get increased emoji slots, better audio
                quality, and more!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
