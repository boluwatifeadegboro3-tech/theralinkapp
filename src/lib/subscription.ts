// Subscription tier configuration
export const SUBSCRIPTION_TIERS = {
  free: {
    name: 'Free',
    dailyAIChatLimit: 5,
    features: [
      'Basic mood tracking',
      'Daily check-ins',
      '5 AI chat messages/day',
      'Journal entries',
    ],
    lockedFeatures: [
      'Guided tracks',
      'Peer circles',
      'AI insights',
      'Progress reports',
      'Voice mode',
      'Offline downloads',
    ],
  },
  premium: {
    name: 'Premium',
    dailyAIChatLimit: Infinity,
    features: [
      'Unlimited AI chat',
      'All guided tracks',
      'Voice conversations',
      'Advanced insights & patterns',
      'Priority circle access',
      'Therapist-shareable reports',
      'Offline content downloads',
    ],
  },
  premium_annual: {
    name: 'Premium Annual',
    dailyAIChatLimit: Infinity,
    features: [
      'All Premium features',
      '2 months free',
      'Priority support',
    ],
  },
} as const;

export type SubscriptionTier = keyof typeof SUBSCRIPTION_TIERS;

export interface SubscriptionStatus {
  subscribed: boolean;
  tier: SubscriptionTier;
  subscriptionEnd: string | null;
  productId: string | null;
}

export const PRICING = {
  monthly: {
    priceId: 'price_1SmanRRHrxzpkxJHpkJEAyt7',
    amount: 9.99,
    currency: 'GBP',
    interval: 'month',
  },
  annual: {
    priceId: 'price_1SsZxjRHrxzpkxJHUswlvBHP',
    amount: 79.99,
    currency: 'GBP',
    interval: 'year',
    savings: '2 months free',
  },
} as const;

export function canUseAIChat(tier: SubscriptionTier, currentUsage: number): boolean {
  const limit = SUBSCRIPTION_TIERS[tier].dailyAIChatLimit;
  return currentUsage < limit;
}

export function getRemainingAIChatMessages(tier: SubscriptionTier, currentUsage: number): number | 'unlimited' {
  const limit = SUBSCRIPTION_TIERS[tier].dailyAIChatLimit;
  if (limit === Infinity) return 'unlimited';
  return Math.max(0, limit - currentUsage);
}
