

# Fix Premium Feature Locking, Circle Labels, and Free Tier Limits

## 1. Update Free Tier Limits in `src/lib/subscription.ts`

Change the free tier daily limits to match your requirements:

| Feature | Current Free Limit | New Free Limit |
|---|---|---|
| AI Chat (Thera) | 1/day | 3/day |
| Spiral Interruption | 2/day | 1/day |
| Calm-Now | 2/day | 2/day (unchanged) |

Update the `features` and `lockedFeatures` description strings to match.

## 2. Ensure Premium Gating is Enforced (No Free Access)

**File:** `src/hooks/useSubscription.ts`

The current `isPremium` logic on line 282 is:
```
isPremium: isAdmin || isModerator || isOrgMember || status.subscribed || status.tier === 'premium' || status.tier === 'premium_annual' || status.bonusDaysRemaining > 0
```

This is already correct -- regular users without a subscription will get `isPremium: false`. Verify no other code overrides this.

**Files already gated (no changes needed):**
- **Guided Tracks** (`src/pages/Tracks.tsx`) -- already checks `isPremium` and shows `PremiumGateView`
- **Peer Circles** (`src/pages/Circles.tsx`) -- already checks `isPremium` and shows `PremiumGateView`
- **I'm Spiraling** (`src/components/emergency/spiral-v2/SpiralSessionModal.tsx`) -- already checks feature usage and shows `FeatureLimitOverlay` when limit reached
- **Chat with Thera** (`src/components/support/SupportChatContainer.tsx`) -- already checks `canSend` from `useAIChatUsage` and blocks with a toast

## 3. Add Circle Labels to Admin Moderator Assignment Dropdown

**File:** `src/components/admin/ModeratorAssignmentsTab.tsx`

The circle fetch query on line 100 currently selects: `id, title, topic, day_of_week, start_time`

Add `circle_label` to the select query, then update the dropdown on line 463-464 from:
```
{circle.title} - {getDayName(circle.day_of_week)}
```
to:
```
{circle.circle_label ? `[${circle.circle_label}] ` : ''}{circle.title} - {getDayName(circle.day_of_week)}
```

Also update the assignment list display to show the circle label next to circle names wherever assignments are rendered (the enriched assignment cards).

## 4. Add Periodic Role Refresh for Demoted Users

**File:** `src/lib/auth.tsx`

Add a 60-second `setInterval` that re-fetches the user's profile and role. This ensures that when an admin demotes a user, the role change propagates to the client within a minute, automatically locking premium features.

## Summary of File Changes

| File | Change |
|---|---|
| `src/lib/subscription.ts` | Update free tier: AI chat 3/day, spiral 1/day |
| `src/components/admin/ModeratorAssignmentsTab.tsx` | Add `circle_label` to query and display in dropdowns/lists |
| `src/lib/auth.tsx` | Add 60-second periodic role refresh |

