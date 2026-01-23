// Stripe Product/Price IDs for Therapist Subscriptions
export const THERAPIST_STRIPE_IDS = {
  starter_monthly: {
    productId: 'prod_TqQ8sgVQ7JrpcQ',
    priceId: 'price_1SsjI9RHrxzpkxJH4YZDRcBm',
  },
  starter_annual: {
    productId: 'prod_TqQ8E0VpYvYqEn',
    priceId: 'price_1SsjIQRHrxzpkxJH3VYvXAJO',
  },
  pro_monthly: {
    productId: 'prod_TqQ9Q1InPuMjsq',
    priceId: 'price_1SsjInRHrxzpkxJHKtJEe2rb',
  },
  pro_annual: {
    productId: 'prod_TqQ91JNT5eCWqo',
    priceId: 'price_1SsjJ3RHrxzpkxJHojMGbnxV',
  },
} as const;

// Product ID to tier mapping
export const THERAPIST_PRODUCT_TIERS: Record<string, TherapistTier> = {
  'prod_TqQ8sgVQ7JrpcQ': 'starter',
  'prod_TqQ8E0VpYvYqEn': 'starter',
  'prod_TqQ9Q1InPuMjsq': 'pro',
  'prod_TqQ91JNT5eCWqo': 'pro',
};

export type TherapistTier = 'free' | 'starter' | 'pro' | 'enterprise';

export interface TherapistTierConfig {
  name: string;
  clientLimit: number;
  features: string[];
}

export const THERAPIST_TIERS: Record<TherapistTier, TherapistTierConfig> = {
  free: {
    name: 'Free Trial',
    clientLimit: 3,
    features: [
      '3 active clients',
      'Basic client management',
      'Assignment creation',
    ],
  },
  starter: {
    name: 'Starter',
    clientLimit: 10,
    features: [
      '10 active clients',
      'Session notes',
      'AI session prep',
      'Client analytics',
    ],
  },
  pro: {
    name: 'Pro',
    clientLimit: 50,
    features: [
      '50 active clients',
      'Priority support',
      'Advanced analytics',
      'Team collaboration',
    ],
  },
  enterprise: {
    name: 'Enterprise',
    clientLimit: Infinity,
    features: [
      'Unlimited clients',
      'Custom integrations',
      'Dedicated support',
      'White-label options',
    ],
  },
};

export interface TherapistPricing {
  priceId: string;
  amount: number;
  currency: string;
  interval: 'month' | 'year';
  tier: TherapistTier;
  savings?: string;
}

export const THERAPIST_PRICING: Record<string, TherapistPricing> = {
  starter_monthly: {
    priceId: THERAPIST_STRIPE_IDS.starter_monthly.priceId,
    amount: 29,
    currency: 'GBP',
    interval: 'month',
    tier: 'starter',
  },
  starter_annual: {
    priceId: THERAPIST_STRIPE_IDS.starter_annual.priceId,
    amount: 249,
    currency: 'GBP',
    interval: 'year',
    tier: 'starter',
    savings: 'Save £99/year',
  },
  pro_monthly: {
    priceId: THERAPIST_STRIPE_IDS.pro_monthly.priceId,
    amount: 79,
    currency: 'GBP',
    interval: 'month',
    tier: 'pro',
  },
  pro_annual: {
    priceId: THERAPIST_STRIPE_IDS.pro_annual.priceId,
    amount: 699,
    currency: 'GBP',
    interval: 'year',
    tier: 'pro',
    savings: 'Save £249/year',
  },
};

export function getTierFromProductId(productId: string): TherapistTier {
  return THERAPIST_PRODUCT_TIERS[productId] || 'free';
}

export function getClientLimitForTier(tier: TherapistTier): number {
  return THERAPIST_TIERS[tier].clientLimit;
}
