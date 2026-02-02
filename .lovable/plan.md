
# Plan: Therapist Application, Stripe Price Fix, Premium Feature Unlock & Confirmation Email

## Overview

This plan addresses all requested improvements:
1. **Therapist application process** - Create a clear path for users to apply as therapists
2. **Stripe price alignment** - Fix mismatch between displayed £7.99 and charged amount
3. **Premium feature unlock** - Ensure features unlock immediately after subscription
4. **Receipt/confirmation email** - Send email to user after successful subscription

---

## Current State Analysis

### 1. Therapist Application Issue
**Problem:** There's no clear entry point for regular users to apply as therapists.
- The `/therapist` route requires `userRole === 'therapist'` already
- Credential verification exists but is only accessible to existing therapists
- Users have no way to request the therapist role

### 2. Stripe Price Mismatch
**Problem:** The app shows £7.99 but Stripe edge function has old price IDs:

| Location | Price ID | Amount |
|----------|----------|--------|
| `src/lib/subscription.ts` | `price_1SmanRRHrxzpkxJHpkJEAyt7` | £7.99 shown |
| `create-checkout/index.ts` | `price_1SmanRRHrxzpkxJHpkJEAyt7` | £9.99/month (OLD) |
| Stripe (New) | `price_1SvphbRHrxzpkxJHatqLby77` | £7.99/month |
| Stripe (New) | `price_1SvphcRHrxzpkxJHd4zQeFRG` | £63.99/year |

The new Stripe products exist:
- Monthly: `prod_TtcxySl6vSRZFZ` with price `price_1SvphbRHrxzpkxJHatqLby77` (£7.99)
- Annual: `prod_Ttcxk0q7AoA76O` with price `price_1SvphcRHrxzpkxJHd4zQeFRG` (£63.99)

### 3. Premium Feature Unlock
**Current:** Uses `useSubscription` hook which checks Stripe via edge function
- Features check `isPremium` flag which is derived from subscription status
- This should work but we need to verify the product IDs match in `check-subscription`

### 4. No Confirmation Email
**Current:** No webhook or email system for subscription confirmation
- Stripe sends its own receipts by default
- No custom confirmation email from TheraLink

---

## 1. Create Therapist Application Flow

### New Page: Therapist Application Landing

Create a public-facing page where users can learn about becoming a therapist and start the application.

**Route:** `/become-therapist` or `/therapist/apply`

**File: `src/pages/BecomeTherapist.tsx`**

Features:
- Information about therapist benefits
- Requirements (licensed, verified credentials)
- "Start Application" button that:
  - If not logged in → redirect to auth with return URL
  - If logged in → create a therapist application request

### Database: Therapist Applications Table

```sql
CREATE TABLE therapist_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  submitted_at TIMESTAMPTZ DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES auth.users(id),
  rejection_reason TEXT,
  UNIQUE(user_id)
);

ALTER TABLE therapist_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own applications"
ON therapist_applications FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own applications"
ON therapist_applications FOR INSERT
WITH CHECK (auth.uid() = user_id);
```

### Admin Approval Flow

Update Admin page to show therapist applications:
- List pending applications
- Approve → adds `therapist` role to `user_roles` table
- Reject → updates application status with reason

---

## 2. Fix Stripe Price IDs

### Update Edge Function Prices

**File: `supabase/functions/create-checkout/index.ts`**

```typescript
// Update to new correct price IDs
const PRICES = {
  monthly: "price_1SvphbRHrxzpkxJHatqLby77",   // £7.99/month
  annual: "price_1SvphcRHrxzpkxJHd4zQeFRG",    // £63.99/year
};
```

### Update Frontend Price IDs

**File: `src/lib/subscription.ts`**

```typescript
export const PRICING = {
  monthly: {
    priceId: 'price_1SvphbRHrxzpkxJHatqLby77',  // NEW
    amount: 7.99,
    currency: 'GBP',
    interval: 'month' as const,
  },
  annual: {
    priceId: 'price_1SvphcRHrxzpkxJHd4zQeFRG',  // NEW
    amount: 63.99,
    currency: 'GBP',
    interval: 'year' as const,
    savings: '4 months free',
  },
} as const;
```

### Update Product Tier Mapping

**File: `supabase/functions/check-subscription/index.ts`**

```typescript
const PRODUCT_TIERS: Record<string, string> = {
  "prod_TtcxySl6vSRZFZ": "premium",        // NEW Monthly premium
  "prod_Ttcxk0q7AoA76O": "premium_annual", // NEW Annual premium
};
```

---

## 3. Ensure Premium Features Unlock

### Current Flow (Verified Working)
1. User subscribes via Stripe Checkout
2. Redirected to `/dashboard?subscription=success`
3. `useSubscription` hook calls `check-subscription` edge function
4. Edge function queries Stripe for active subscription
5. Returns tier, which sets `isPremium = true`

### Verify Feature Gates

Components using `isPremium`:
- `SubscriptionCard` - Shows premium status
- `UsageLimitBanner` - Hidden for premium
- `PremiumGate` - Unlocks content
- `SpiralInterruptionModal` - Unlimited uses
- `CalmNowModal` - Unlimited uses
- AI Chat features - Unlimited messages

These should work correctly once product IDs are fixed.

---

## 4. Add Subscription Confirmation Email

### Option A: Enable Stripe's Built-in Receipts (Recommended)
Stripe automatically sends receipts if configured in dashboard.

Steps for user:
1. Go to Stripe Dashboard → Settings → Customer emails
2. Enable "Successful payments" email
3. Customize branding in Stripe

### Option B: Custom Edge Function with Resend

If custom email is needed, create a webhook:

**File: `supabase/functions/stripe-webhook/index.ts`**

```typescript
// Listen for checkout.session.completed
// Send confirmation email via Resend
```

For now, I recommend Option A (Stripe's built-in emails) since:
- No additional API key needed
- Stripe handles delivery reliability
- Includes payment details automatically

To enable, the user should configure Stripe Dashboard → Customer emails.

### Add In-App Confirmation

Update the success flow to show a confirmation dialog:

**File: `src/pages/Dashboard.tsx`**

When `?subscription=success` is detected:
1. Show congratulations modal
2. Highlight newly unlocked features
3. Offer to start using premium features

---

## Files Summary

### Files to Create

| File | Purpose |
|------|---------|
| `src/pages/BecomeTherapist.tsx` | Therapist application landing page |
| `src/components/admin/TherapistApplicationsTab.tsx` | Admin review UI |

### Files to Modify

| File | Changes |
|------|---------|
| `supabase/functions/create-checkout/index.ts` | Update price IDs to new £7.99/£63.99 |
| `supabase/functions/check-subscription/index.ts` | Update product tier mapping |
| `src/lib/subscription.ts` | Update price IDs to match |
| `src/App.tsx` | Add `/become-therapist` route |
| `src/pages/Dashboard.tsx` | Add subscription success modal |
| `src/pages/Admin.tsx` | Add therapist applications tab |
| `src/pages/Landing.tsx` | Add "For Therapists" link |

### Database Changes

| Change | Purpose |
|--------|---------|
| New `therapist_applications` table | Track therapist applications |
| RLS policies | Security for applications |

---

## Implementation Priority

### Phase 1: Critical Fixes (Do First)
1. Update `create-checkout` with correct price IDs (£7.99/£63.99)
2. Update `check-subscription` with new product IDs
3. Update `src/lib/subscription.ts` to match

### Phase 2: User Experience
4. Add subscription success modal in Dashboard
5. Enable Stripe customer emails (user action in Stripe Dashboard)

### Phase 3: Therapist Application
6. Create `therapist_applications` table
7. Create `BecomeTherapist.tsx` page
8. Update Admin page with approval flow
9. Add "Become a Therapist" link to Landing/Footer

---

## User Experience After Implementation

### Subscription Flow
1. User sees £7.99/month pricing
2. Clicks Subscribe → Stripe Checkout shows £7.99
3. After payment → Stripe sends receipt email
4. Returns to app → Success modal shows
5. Premium features immediately unlocked

### Therapist Application Flow
1. User visits `/become-therapist`
2. Sees requirements and benefits
3. Clicks "Apply" → Creates application
4. Redirected to credentials form (reusing existing components)
5. Admin reviews → Approves
6. User gets `therapist` role → Can access `/therapist` portal

---

## Email Configuration Note

For the receipt and confirmation email:

**Stripe's Built-in Option (Recommended):**
- Stripe Dashboard → Settings → Emails → Customer emails
- Enable "Successful payments"
- This sends payment receipts automatically

**If Custom TheraLink Email Needed Later:**
- Requires Resend API key
- Create webhook edge function
- More complex but allows custom branding
