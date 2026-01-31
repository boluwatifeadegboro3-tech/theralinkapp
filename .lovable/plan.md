
# Plan: Reduce Price to £4.99 and Add Country-Based Pricing

## Overview

This plan updates the subscription pricing from £9.99 to £4.99/month and implements dynamic pricing based on the user's country.

---

## Pricing Strategy

**Base Price (UK/US/Western Europe):** £4.99/month or $4.99/month
**Reduced Price (Developing Markets):** £2.99 or equivalent

| Region | Monthly | Annual | Currency |
|--------|---------|--------|----------|
| UK | £4.99 | £39.99 | GBP |
| US | $4.99 | $39.99 | USD |
| Europe | €4.99 | €39.99 | EUR |
| India | ₹149 | ₹1,199 | INR |
| Brazil | R$19.99 | R$159.99 | BRL |
| Other | $4.99 | $39.99 | USD (default) |

Annual pricing gives ~2 months free (10 months cost for 12 months).

---

## Technical Implementation

### 1. Create New Stripe Prices

Create prices in multiple currencies for both monthly and annual plans:

**Monthly Prices:**
- GBP: £4.99/month
- USD: $4.99/month  
- EUR: €4.99/month
- INR: ₹149/month
- BRL: R$19.99/month

**Annual Prices:**
- GBP: £39.99/year
- USD: $39.99/year
- EUR: €39.99/year
- INR: ₹1,199/year
- BRL: R$159.99/year

### 2. Update Subscription Configuration

**File: `src/lib/subscription.ts`**

Replace the single-currency PRICING with a multi-currency structure:

```typescript
export const REGIONAL_PRICING = {
  GBP: {
    monthly: { priceId: 'price_xxx', amount: 4.99, symbol: '£' },
    annual: { priceId: 'price_xxx', amount: 39.99, symbol: '£', savings: '2 months free' },
  },
  USD: {
    monthly: { priceId: 'price_xxx', amount: 4.99, symbol: '$' },
    annual: { priceId: 'price_xxx', amount: 39.99, symbol: '$', savings: '2 months free' },
  },
  EUR: {
    monthly: { priceId: 'price_xxx', amount: 4.99, symbol: '€' },
    annual: { priceId: 'price_xxx', amount: 39.99, symbol: '€', savings: '2 months free' },
  },
  INR: {
    monthly: { priceId: 'price_xxx', amount: 149, symbol: '₹' },
    annual: { priceId: 'price_xxx', amount: 1199, symbol: '₹', savings: '2 months free' },
  },
  BRL: {
    monthly: { priceId: 'price_xxx', amount: 19.99, symbol: 'R$' },
    annual: { priceId: 'price_xxx', amount: 159.99, symbol: 'R$', savings: '2 months free' },
  },
};

// Country to currency mapping
export const COUNTRY_CURRENCY_MAP: Record<string, string> = {
  GB: 'GBP', UK: 'GBP',
  US: 'USD', CA: 'USD',
  DE: 'EUR', FR: 'EUR', IT: 'EUR', ES: 'EUR', NL: 'EUR',
  IN: 'INR',
  BR: 'BRL',
  // Default: USD
};
```

### 3. Create Country Detection Hook

**New File: `src/hooks/useUserCountry.ts`**

```typescript
// Detects user country from:
// 1. Profile (if saved)
// 2. IP geolocation API (fallback)
// 3. Browser locale (final fallback)
```

### 4. Update Create-Checkout Edge Function

**File: `supabase/functions/create-checkout/index.ts`**

Modify to accept currency parameter and select the correct price:

```typescript
// Accept { priceType, currency } in request body
// Look up price ID from regional pricing map
// Pass correct price to Stripe checkout
```

### 5. Update UI Components

**Files to update:**
- `src/components/subscription/UpgradeModal.tsx` - Show regional prices
- `src/components/subscription/SubscriptionCard.tsx` - Show regional prices
- `src/hooks/useSubscription.ts` - Pass currency to checkout

---

## Files to Create

| File | Purpose |
|------|---------|
| `src/hooks/useUserCountry.ts` | Detect user's country and currency |

## Files to Modify

| File | Changes |
|------|---------|
| `src/lib/subscription.ts` | Add regional pricing config, country-currency map |
| `supabase/functions/create-checkout/index.ts` | Accept currency, select regional price |
| `src/components/subscription/UpgradeModal.tsx` | Display regional prices with correct currency |
| `src/components/subscription/SubscriptionCard.tsx` | Display regional prices |
| `src/hooks/useSubscription.ts` | Pass currency to checkout |

---

## User Experience

1. User opens upgrade modal
2. App detects their country (from profile or IP)
3. Prices display in their local currency (e.g., ₹149/month for India)
4. User clicks Subscribe
5. Stripe checkout opens with the correct regional price
6. User completes payment in their currency

---

## Summary

| Change | Benefit |
|--------|---------|
| £4.99 base price | More accessible pricing |
| Regional currencies | Local payment experience |
| Purchasing power parity | Fair pricing globally |
| Auto-detection | Seamless UX |
