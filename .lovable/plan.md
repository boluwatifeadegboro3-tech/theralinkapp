

# Update Contact Email and Verify Premium Feature Locking

## 1. Update Contact Email to info@theralinkapp.me

Three files have incorrect or inconsistent email addresses that need updating:

| File | Current Email | New Email |
|---|---|---|
| `src/pages/EnterpriseSetup.tsx` (line 553) | `theralinkappp@gmail.com` | `info@theralinkapp.me` |
| `src/components/enterprise/OrgBillingTab.tsx` (line 322) | `enterprise@theralink.app` | `info@theralinkapp.me` |
| `src/pages/PrivacyPolicy.tsx` | `info@theralinkapp.me` | Already correct (no change) |

## 2. Premium Feature Locking Verification

The premium features are already correctly gated. Here is the current state:

| Feature | Gating Method | Status |
|---|---|---|
| **Guided Tracks** | `PremiumGateView` in `src/pages/Tracks.tsx` | Already locked for free users |
| **Peer Circles** | `PremiumGateView` in `src/pages/Circles.tsx` | Already locked for free users |
| **Chat with Thera** | `useAIChatUsage` limits to 3/day for free users | Already limited |
| **I'm Spiraling** | `useFeatureUsage` limits to 1/day for free users | Already limited |
| **Calm-Now** | `useFeatureUsage` limits to 2/day for free users | Already limited |

The `isPremium` logic in `useSubscription.ts` only returns `true` for admins, moderators, org members, or users with active subscriptions/bonus days. Regular unsubscribed users correctly get `isPremium: false`.

No changes needed for premium locking -- it is already working as intended from the previous updates.

## Technical Details

### Files to Modify

| File | Change |
|---|---|
| `src/pages/EnterpriseSetup.tsx` | Replace `theralinkappp@gmail.com` with `info@theralinkapp.me` on line 553 |
| `src/components/enterprise/OrgBillingTab.tsx` | Replace `enterprise@theralink.app` with `info@theralinkapp.me` on line 322 |

