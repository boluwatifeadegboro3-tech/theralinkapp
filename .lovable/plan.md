

## Remove Subscription & Referral Cards from Profile

Since the app is now free for all client users, the Subscription card and Referral card on the Profile page are no longer relevant.

### Changes

#### 1. `src/pages/Profile.tsx`
- Remove the entire Subscription section (lines 271-285) — the `<Card>` wrapping `<SubscriptionCard />`
- Remove the `<ReferralCard />` (line 288)
- Remove unused imports: `SubscriptionCard`, `ReferralCard`, `Crown`

#### 2. `src/pages/StabilitySprint.tsx`
- Remove the `<SubscriptionCard compact />` usage (line 155) and the surrounding "Unlock Days 2-7 with Premium" card, since everything is free now
- Remove the `SubscriptionCard` import

### Files changed

| File | Change |
|---|---|
| `src/pages/Profile.tsx` | Remove Subscription card, Referral card, and unused imports |
| `src/pages/StabilitySprint.tsx` | Remove premium gate card with SubscriptionCard |

