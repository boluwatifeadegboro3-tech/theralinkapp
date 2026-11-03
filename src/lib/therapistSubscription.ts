// Stripe Product/Price IDs for Therapist Subscriptions
export const THERAPIST_STRIPE_IDS = {
  starter_monthly: {
    productId: 'prod_UFe0KEDqhSaIi8',
    priceId: 'price_1TH8iORHrxzpkxJHOwbb5UIP',
  },
  starter_annual: {
    productId: 'prod_UFe00hnYqPiLB0',
    priceId: 'price_1TH8iPRHrxzpkxJHCjxkI2gd',
  },
  pro_monthly: {
    productId: 'prod_UFe0DtTed9qAz3',
    priceId: 'price_1TH8iQRHrxzpkxJHFDcIoNox',
  },
  pro_annual: {
    productId: 'prod_UFe03vqXVFDzFZ',
    priceId: 'price_1TH8iRRHrxzpkxJHxLe0ZPce',
  },
} as const;

// Product ID to tier mapping
export const THERAPIST_PRODUCT_TIERS: Record<string, TherapistTier> = {
  'prod_UFe0KEDqhSaIi8': 'starter',
  'prod_UFe00hnYqPiLB0': 'starter',
  'prod_UFe0DtTed9qAz3': 'pro',
  'prod_UFe03vqXVFDzFZ': 'pro',
};

export type TherapistTier = 'free' | 'starter' | 'pro' | 'enterprise';

export interface TherapistTierConfig {
  name: string;
  clientLimit: number;
  features: string[];
}

const SHARED_FEATURES = [
  'Full dashboard & tools',
  'Assign tools & track progress',
  'Full analytics & AI session prep',
];

export const THERAPIST_TIERS: Record<TherapistTier, TherapistTierConfig> = {
  free: {
    name: 'Free (Early Access)',
    clientLimit: 3,
    features: [
      'Up to 3 clients',
      ...SHARED_FEATURES,
    ],
  },
  starter: {
    name: 'Starter',
    clientLimit: 10,
    features: [
      'Up to 10 clients',
      ...SHARED_FEATURES,
    ],
  },
  pro: {
    name: 'Pro',
    clientLimit: Infinity,
    features: [
      'Unlimited clients',
      ...SHARED_FEATURES,
      'Eligible for the paid moderator programme',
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
    amount: 12,
    currency: 'GBP',
    interval: 'month',
    tier: 'starter',
  },
  starter_annual: {
    priceId: THERAPIST_STRIPE_IDS.starter_annual.priceId,
    amount: 99,
    currency: 'GBP',
    interval: 'year',
    tier: 'starter',
    savings: 'Save £45/year',
  },
  pro_monthly: {
    priceId: THERAPIST_STRIPE_IDS.pro_monthly.priceId,
    amount: 29,
    currency: 'GBP',
    interval: 'month',
    tier: 'pro',
  },
  pro_annual: {
    priceId: THERAPIST_STRIPE_IDS.pro_annual.priceId,
    amount: 249,
    currency: 'GBP',
    interval: 'year',
    tier: 'pro',
    savings: 'Save £99/year',
  },
};

export function getTierFromProductId(productId: string): TherapistTier {
  return THERAPIST_PRODUCT_TIERS[productId] || 'free';
}

export function getClientLimitForTier(tier: TherapistTier): number {
  return THERAPIST_TIERS[tier].clientLimit;
}

/** Only Pro (or Enterprise) therapists qualify for the paid moderator programme. */
export function isPaidModeratorEligible(tier: TherapistTier | null | undefined): boolean {
  return tier === 'pro' || tier === 'enterprise';
}
