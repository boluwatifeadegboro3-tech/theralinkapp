

# Plan: Clean Up Remaining Trial References and Ensure Strict Premium Enforcement

## Current Status

The core subscription logic is **already correct** from our previous changes:
- Organization members automatically get premium via the `isOrgMember` check in `useSubscription`
- Removed members lose premium because `organization_id` is cleared from their profile
- No free trial or referral bonus can grant premium tier (the `hasActiveBonus` bypass was removed)
- `isPremium` is only `true` for: admins, moderators, org members with valid license, or paid Stripe subscribers

## Remaining Cleanup

There are stale trial references in comments and test files that should be removed for clarity and to prevent confusion.

### Changes

| File | Change |
|------|--------|
| `src/components/subscription/PremiumGate.tsx` | Remove stale comment on line 63 that says "includes active trial" -- replace with accurate comment |
| `src/components/subscription/__tests__/PremiumGate.test.tsx` | Remove "Trial User" and "Expired Trial" test blocks that reference `isOnTrial` and trial localStorage logic, since trials no longer exist |
| `src/hooks/__tests__/useSubscription.test.ts` | Update tests that expect `bonusDaysRemaining` to grant `isPremium: true` -- bonus days should NOT grant premium anymore |

### How It Works (Confirmed)

- **User signs up** -- all premium features locked (free tier)
- **User subscribes via Stripe** -- `check-subscription` returns `subscribed: true`, features unlock
- **User joins an organization** -- `profile.organization_id` is set, `useSubscription` checks `organization_licenses` for valid license, `isOrgMember` becomes true, features unlock
- **User is removed from organization** -- admin clears `organization_id` from profile, 60-second auth polling detects the change, `isOrgMember` becomes false, features lock
- **User deletes account** -- `self-delete-account` edge function permanently removes auth record and cascades deletion

These are cosmetic/test-only changes. No functional logic changes are needed since the subscription enforcement is already correct.

