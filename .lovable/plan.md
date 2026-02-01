
# Plan: Update Spiral Timing & Restructure Subscription Tiers

## Overview

This plan addresses three changes:
1. **Reduce spiral pause** from 12 seconds to 5 seconds max
2. **Restructure free/premium features** with the new split you defined
3. **Update pricing** to £7.99 early / £9.99 standard

---

## 1. Reduce Spiral Interruption Pause

**Current:** 12-second forced wait before Continue button appears

**New:** 5-second wait (still therapeutic, but less frustrating)

### File Change

**File: `src/components/emergency/spiral/DecelerationScreen.tsx`**

```typescript
// Change line 9 from:
const DELAY_SECONDS = 12;

// To:
const DELAY_SECONDS = 5;
```

---

## 2. Restructure Free vs Premium Features

### New Feature Split

| Free Tier | Premium Tier |
|-----------|--------------|
| Limited Spiral Interruption (1-2 basic exercises) | Full Spiral Interruption (unlimited, dynamic) |
| Calm-Now Button (1-2 uses/day, same response) | Advanced AI Coaching (unlimited, memory) |
| Read-only content (scripts, validation, psychoeducation) | Personalized regulation paths |
| 1 AI check-in/day (no memory, no follow-ups) | Context-aware responses |
| Basic grounding | Human coaching access |
| Breath pacing | Night-time mode responses |

### Updated Configuration

**File: `src/lib/subscription.ts`**

```typescript
export const SUBSCRIPTION_TIERS = {
  free: {
    name: 'Free',
    dailyAIChatLimit: 1,           // Down from 5 to 1
    dailySpiralLimit: 2,           // NEW: Limited spiral uses
    dailyCalmNowLimit: 2,          // NEW: Limited Calm-Now uses
    features: [
      '1 AI check-in/day',
      'Basic grounding exercises',
      'Breath pacing',
      'Read-only support content',
      'Limited Spiral Interruption (2/day)',
    ],
    lockedFeatures: [
      'Unlimited AI with memory',
      'Full Spiral Interruption',
      'Personalized regulation',
      'Context-aware responses',
      'Night-time mode',
    ],
  },
  premium: {
    name: 'Premium',
    dailyAIChatLimit: Infinity,
    dailySpiralLimit: Infinity,
    dailyCalmNowLimit: Infinity,
    features: [
      'Unlimited AI coaching with memory',
      'Full Spiral Interruption',
      'Dynamic pacing & intensity',
      'Context-aware responses',
      'Personalized regulation paths',
      'Night-time mode',
      'Human coaching access',
    ],
  },
  // ... premium_annual stays similar
};
```

### Pricing Update

```typescript
export const PRICING = {
  monthly: {
    priceId: 'price_xxx',  // Will create new Stripe price
    amount: 7.99,          // Early bird price
    standardAmount: 9.99,  // Standard price
    currency: 'GBP',
    interval: 'month',
  },
  annual: {
    priceId: 'price_xxx',  // Will create new Stripe price
    amount: 63.99,         // £7.99 x 8 months (4 months free)
    currency: 'GBP',
    interval: 'year',
    savings: '4 months free',
  },
};
```

---

## 3. Implement Usage Tracking for Free Tier Limits

### New Database Table

```sql
CREATE TABLE daily_feature_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  feature TEXT NOT NULL,  -- 'spiral', 'calm_now', 'ai_chat'
  usage_count INTEGER DEFAULT 0,
  date DATE DEFAULT CURRENT_DATE,
  UNIQUE(user_id, feature, date)
);
```

### New Hook: `useFeatureUsage.ts`

Tracks and enforces daily limits:
- `checkCanUseFeature(feature)` - returns true/false
- `incrementUsage(feature)` - records usage
- `getRemainingUses(feature)` - shows count

---

## 4. Gate Premium Features

### Update Spiral Interruption Modal

**File: `src/components/emergency/SpiralInterruptionModal.tsx`**

Add limit check before allowing full spiral flow:
- Free users: Show basic grounding only after 2 daily uses
- Premium users: Full dynamic experience

### Update Calm-Now Modal

**File: `src/components/emergency/CalmNowModal.tsx`**

Add limit check:
- Free users: After 2 uses, show generic response OR upgrade prompt
- Premium users: Personalized AI recommendations

### Update AI Chat

Already gated by `useAIChatUsage.ts` - just change limit from 5 to 1

---

## Files to Create

| File | Purpose |
|------|---------|
| `src/hooks/useFeatureUsage.ts` | Track daily feature usage |

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/emergency/spiral/DecelerationScreen.tsx` | Change 12s to 5s |
| `src/lib/subscription.ts` | Update tiers, pricing, add limits |
| `src/components/emergency/SpiralInterruptionModal.tsx` | Add usage check |
| `src/components/emergency/CalmNowModal.tsx` | Add usage check |
| `src/components/subscription/SubscriptionCard.tsx` | Update displayed features |
| `src/hooks/useAIChatUsage.ts` | Limit updates automatically from tier config |

## Database Changes

| Change | Purpose |
|--------|---------|
| New `daily_feature_usage` table | Track spiral, calm-now usage per day |

---

## User Experience

### Free User Flow

1. Opens app, uses Spiral Interruption → Works (1st use)
2. Later, uses it again → Works (2nd use)
3. Tries 3rd time → Sees "You've used your daily limit. Upgrade for unlimited access."
4. Same pattern for Calm-Now and AI Chat

### What Free Users Feel

> "This helps... but I want more support when it happens again."

### Premium User Flow

- Unlimited everything
- AI remembers patterns
- Personalized, context-aware responses

---

## Summary

| Change | Before | After |
|--------|--------|-------|
| Spiral pause | 12 seconds | 5 seconds |
| AI chat limit | 5/day | 1/day |
| Spiral limit | Unlimited | 2/day free, unlimited premium |
| Calm-Now limit | Unlimited | 2/day free, unlimited premium |
| Monthly price | £9.99 | £7.99 early / £9.99 standard |
| Annual price | £79.99 | £63.99 (4 months free) |
