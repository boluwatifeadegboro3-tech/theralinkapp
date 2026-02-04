
# Plan: Lock Premium Features After Trial + Unlock All on Subscribe

## Overview

Implement feature usage limits for free-tier users (including expired trials) and ensure premium subscribers have unlimited access.

---

## 1. Create FeatureLimitOverlay Component

**New file**: `src/components/subscription/FeatureLimitOverlay.tsx`

A reusable overlay shown when daily limits are reached:

| Element | Description |
|---------|-------------|
| Lock icon | Visual indicator of locked state |
| "Daily Limit Reached" message | Clear explanation |
| Reset timer | Shows hours until midnight reset |
| Premium benefits | Feature-specific unlock description |
| Upgrade buttons | Monthly (£7.99) and Annual (£63.99) CTAs |
| "Maybe later" | Dismisses overlay |

---

## 2. Update CalmNowModal with Usage Limits

**File**: `src/components/emergency/CalmNowModal.tsx`

Changes:
- Import `useFeatureUsage` hook
- Import `FeatureLimitOverlay` component
- On modal open, check `checkCanUse('calm_now')`
- If limit reached → show `FeatureLimitOverlay` instead of input form
- If allowed → proceed normally
- Call `incrementUsage('calm_now')` after successful AI response
- Show remaining uses indicator for free users

---

## 3. Update SpiralInterruptionModal with Usage Limits

**File**: `src/components/emergency/SpiralInterruptionModal.tsx`

Changes:
- Import `useFeatureUsage` and `useSubscription` hooks
- Import `FeatureLimitOverlay` component  
- Add `limitReached` state
- On modal open, check `checkCanUse('spiral')`
- If limit reached → show `FeatureLimitOverlay` before containment phase
- If allowed → proceed with normal spiral flow
- Call `incrementUsage('spiral')` when entering containment phase
- Allow completion of current session even if started at limit

---

## 4. Verify Premium Access Logic

The existing `useSubscription` hook already correctly grants `isPremium` when:

```typescript
isPremium: isAdmin || isOrgMember || 
           status.tier === 'premium' || 
           status.tier === 'premium_annual' || 
           status.bonusDaysRemaining > 0
```

The `useFeatureUsage` hook checks `isPremium` first:

```typescript
const checkCanUse = useCallback((feature: FeatureType): boolean => {
  // Premium users have unlimited access
  if (isPremium) return true;
  // ... limit checking for free users
}, [tier, isPremium, usage]);
```

**This ensures all subscribers (monthly, annual, trial, org members, admins) bypass all limits.**

---

## 5. Export New Component

**File**: `src/components/subscription/index.ts`

Add: `export { FeatureLimitOverlay } from './FeatureLimitOverlay';`

---

## User Experience Matrix

| User Type | Spiral Limit | Calm-Now Limit | AI Chat Limit |
|-----------|--------------|----------------|---------------|
| Free (no trial) | 2/day | 2/day | 1/day |
| Trial (active) | Unlimited | Unlimited | Unlimited |
| Trial (expired) | 2/day | 2/day | 1/day |
| Premium Monthly | Unlimited | Unlimited | Unlimited |
| Premium Annual | Unlimited | Unlimited | Unlimited |
| Org Member | Unlimited | Unlimited | Unlimited |
| Admin | Unlimited | Unlimited | Unlimited |

---

## Files to Modify

| File | Action |
|------|--------|
| `src/components/subscription/FeatureLimitOverlay.tsx` | **CREATE** |
| `src/components/subscription/index.ts` | Add export |
| `src/components/emergency/CalmNowModal.tsx` | Add usage limit check |
| `src/components/emergency/SpiralInterruptionModal.tsx` | Add usage limit check |

---

## Technical Flow

```text
User opens Calm-Now or Spiral modal
         ↓
Check isPremium (from useSubscription)
         ↓
    ┌────┴────┐
    │ Premium │ → Proceed normally (unlimited)
    └────┬────┘
         │ No
         ↓
Check checkCanUse(feature) from useFeatureUsage
         ↓
    ┌────┴────┐
    │ Can Use │ → Show feature, incrementUsage on use
    └────┬────┘
         │ No
         ↓
Show FeatureLimitOverlay with upgrade CTAs
```
