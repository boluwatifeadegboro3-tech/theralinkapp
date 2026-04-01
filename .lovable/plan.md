

## Make the App Free for All Users (Clients)

The simplest and most reliable approach: make `isPremium` always return `true` for non-therapist users in the subscription context. This instantly removes all gates, limits, and upgrade prompts across the entire client app without touching dozens of individual components.

### Approach

Since the therapist subscription system is completely separate (`useTherapistSubscription`, `TherapistFeatureGate`), we can safely make all client users "premium" without affecting therapist billing.

### Changes

#### 1. `src/lib/subscription-context.tsx` — Always set `isPremium` to `true`

**Line 263**: Change the `isPremium` calculation to always be `true`:

```typescript
// Before
const isPremium = isAdmin || isModerator || isOrgMember || status.subscribed || status.tier === 'premium' || status.tier === 'premium_annual';

// After
const isPremium = true;
```

Also remove the `hasGrantedPremium` check (lines 266-283) since it's now redundant, and simplify `isPremiumFinal` to just `true`.

This single change makes every `PremiumGate`, `FeatureLimitOverlay`, `UsageLimitBanner`, `PremiumUpgradeBanner`, feature usage limit, and conditional lock icon across the entire app behave as if the user is premium.

#### 2. `src/components/dashboard/PremiumUpgradeBanner.tsx` — Hide completely

Return `null` unconditionally (or remove usage from parent). The banner says "Upgrade to Premium" which no longer applies.

#### 3. `src/components/subscription/SubscriptionCard.tsx` — Hide upgrade UI

Since `isPremium` is always true, this component will show "Premium Active" even for users without Stripe subscriptions. Instead, return `null` when there's no active Stripe subscription — this hides the card entirely from the client UI.

#### 4. `src/components/subscription/UsageLimitBanner.tsx` — Will auto-hide

Already checks `isPremium` and returns null when true. No change needed.

#### 5. `src/pages/Tracks.tsx` and `src/pages/Circles.tsx` — Will auto-unlock

Already check `isPremium` before showing `PremiumGateView`. No change needed.

### What stays unchanged
- **Therapist subscription system** — entirely separate (`useTherapistSubscription`, `TherapistFeatureGate`, `TherapistSubscriptionCard`) and unaffected
- **Edge functions** — `check-subscription` and `create-checkout` remain in place (useful if you ever re-enable client billing)
- **Usage tracking** — `daily_feature_usage` table still records usage for analytics, but limits are bypassed

### Files changed

| File | Change |
|---|---|
| `src/lib/subscription-context.tsx` | Set `isPremium = true` always |
| `src/components/dashboard/PremiumUpgradeBanner.tsx` | Return `null` always |
| `src/components/subscription/SubscriptionCard.tsx` | Return `null` when no active Stripe sub |

