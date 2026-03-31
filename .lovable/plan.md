

## Update Therapist Pricing: £12/mo Starter, £29/mo Pro

Clients remain free. Only therapists pay. The tier structure, pricing, features, and Stripe price IDs all need updating.

### New Pricing Structure

| Tier | Monthly | Annual | Client Limit |
|---|---|---|---|
| Free (Early Access) | £0 | — | 3 |
| Starter | £12/mo | £99/yr (Save £45) | 10 |
| Pro | £29/mo | £249/yr (Save £99) | Unlimited |

Enterprise tier removed from UI (can stay as a type for future use).

### Step 1: Create New Stripe Prices

Create 4 new prices on the existing Stripe products:
- **Starter Monthly**: £12/mo on `prod_TqQ8sgVQ7JrpcQ`
- **Starter Annual**: £99/yr on `prod_TqQ8E0VpYvYqEn`
- **Pro Monthly**: £29/mo on `prod_TqQ9Q1InPuMjsq`
- **Pro Annual**: £249/yr on `prod_TqQ91JNT5eCWqo`

### Step 2: Update `src/lib/therapistSubscription.ts`

- Update `THERAPIST_STRIPE_IDS` with new price IDs
- Update `THERAPIST_PRICING` amounts: Starter £12/£99, Pro £29/£249
- Update feature lists to match the spec:
  - **Free**: Up to 3 clients, Core tools, Feedback access
  - **Starter**: Up to 10 clients, Therapist dashboard, Assign tools, Progress tracking
  - **Pro**: Unlimited clients, Full analytics, AI session prep, Priority features
- Update `THERAPIST_TIERS` — Pro `clientLimit` stays `Infinity`

### Step 3: Update Edge Functions

**`supabase/functions/create-therapist-checkout/index.ts`**:
- Update `PRICE_IDS` with new Stripe price IDs
- Update `TIER_LIMITS`: starter = 10, pro = unlimited (999999)

**`supabase/functions/check-therapist-subscription/index.ts`**:
- Update `TIER_LIMITS`: starter = 10, pro = 999999

### Step 4: Update UI Copy

**`TherapistSubscriptionCard.tsx`** and **`TherapistUpgradeModal.tsx`**:
- Free tier label: "Free (Early Access)" instead of "Free Trial"
- Free tier description: "Get started" → "Start with the essentials"
- Starter description: "For growing practices" (keep)
- Pro description: "For established practices" → "Full clinical suite"

### Files Changed

| File | Change |
|---|---|
| `src/lib/therapistSubscription.ts` | New prices, features, limits |
| `supabase/functions/create-therapist-checkout/index.ts` | New price IDs |
| `supabase/functions/check-therapist-subscription/index.ts` | Updated tier limits |
| `src/components/therapist/TherapistSubscriptionCard.tsx` | Updated copy |
| `src/components/therapist/TherapistUpgradeModal.tsx` | Updated copy |

