// Subscription tier configuration
export const SUBSCRIPTION_TIERS = {
  free: {
    name: 'Free',
    dailyAIChatLimit: 3,
    dailySpiralLimit: 1,
    dailyCalmNowLimit: 2,
    features: [
      '3 Thera check-ins per day',
      'Core grounding & breathing tools',
      'Breath pacing exercises',
      'Mental health resource library',
      '1 Spiral Interruption per day',
      '2 Calm-Now sessions per day',
    ],
    lockedFeatures: [
      'Unlimited Thera — your AI companion remembers you',
      'Instant Spiral Interruption — anytime, unlimited',
      'Guided recovery tracks',
      'Peer support circles',
      'Personalised regulation paths',
      'Context-aware responses that learn from you',
      'Night-time support — always there when it\'s hardest',
      '1-on-1 human coaching access',
    ],
  },
  premium: {
    name: 'Premium',
    dailyAIChatLimit: Infinity,
    dailySpiralLimit: Infinity,
    dailyCalmNowLimit: Infinity,
    features: [
      'Unlimited Thera sessions — your AI companion remembers you',
      'Instant Spiral Interruption — anytime, unlimited',
      'Calm-Now on demand — no daily limits',
      'Dynamic pacing that adapts to your state',
      'Context-aware responses that learn from you',
      'Personalised regulation — tailored to what works for you',
      'Night-time support — always there when it\'s hardest',
      '1-on-1 human coaching access',
    ],
  },
  premium_annual: {
    name: 'Premium',
    dailyAIChatLimit: Infinity,
    dailySpiralLimit: Infinity,
    dailyCalmNowLimit: Infinity,
    features: [
      'Unlimited Thera sessions — your AI companion remembers you',
      'Instant Spiral Interruption — anytime, unlimited',
      'Calm-Now on demand — no daily limits',
      'Dynamic pacing that adapts to your state',
      'Context-aware responses that learn from you',
      'Personalised regulation — tailored to what works for you',
      'Night-time support — always there when it\'s hardest',
      '1-on-1 human coaching access',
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
    priceId: 'price_1SvphbRHrxzpkxJHatqLby77',
    amount: 7.99,
    currency: 'GBP',
    interval: 'month' as const,
  },
  annual: {
    priceId: 'price_1SvphcRHrxzpkxJHd4zQeFRG',
    amount: 63.99,
    currency: 'GBP',
    interval: 'year' as const,
    savings: '4 months free',
  },
} as const;

export type FeatureType = 'ai_chat' | 'spiral' | 'calm_now';

export function getFeatureLimit(tier: SubscriptionTier, feature: FeatureType): number {
  const tierConfig = SUBSCRIPTION_TIERS[tier];
  switch (feature) {
    case 'ai_chat':
      return tierConfig.dailyAIChatLimit;
    case 'spiral':
      return tierConfig.dailySpiralLimit;
    case 'calm_now':
      return tierConfig.dailyCalmNowLimit;
    default:
      return 0;
  }
}

export function canUseFeature(tier: SubscriptionTier, feature: FeatureType, currentUsage: number): boolean {
  const limit = getFeatureLimit(tier, feature);
  return currentUsage < limit;
}

export function getRemainingUses(tier: SubscriptionTier, feature: FeatureType, currentUsage: number): number | 'unlimited' {
  const limit = getFeatureLimit(tier, feature);
  if (limit === Infinity) return 'unlimited';
  return Math.max(0, limit - currentUsage);
}

// Legacy functions for backward compatibility
export function canUseAIChat(tier: SubscriptionTier, currentUsage: number): boolean {
  return canUseFeature(tier, 'ai_chat', currentUsage);
}

export function getRemainingAIChatMessages(tier: SubscriptionTier, currentUsage: number): number | 'unlimited' {
  return getRemainingUses(tier, 'ai_chat', currentUsage);
}
