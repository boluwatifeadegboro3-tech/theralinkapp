
# Plan: Fix Enterprise Member Removal, Account Deletion, and Remove Free Trial/Bonus Premium

## 1. Remove Referral Bonus Premium Access (No Free Tier Bypass)

**Problem**: The `useSubscription` hook grants `tier: 'premium'` when a user has active referral bonus days (`hasActiveBonus`). This means users can get premium features without subscribing. The user wants ALL premium features locked until they actually subscribe (or are an org member/admin/moderator).

**Fix in `src/hooks/useSubscription.ts`**:
- Remove the `hasActiveBonus` logic that sets `tier: 'premium'` on line 141
- Keep tracking `bonusDaysRemaining` for display purposes in the referral card, but do NOT let it influence `tier` or `isPremium`
- The tier should only be set based on actual Stripe subscription status

**Before**: `tier: hasSubscription ? data.tier : (hasActiveBonus ? 'premium' : 'free')`
**After**: `tier: hasSubscription ? (data.tier || 'free') : 'free'`

---

## 2. Fix Self-Service Account Deletion (Actually Delete, Not Just Anonymize)

**Problem**: The `DangerZone.tsx` component only anonymizes the profile -- it doesn't actually delete the auth account. The user wants actual account deletion.

**Fix in `src/components/settings/DangerZone.tsx`**:
- Call the existing `delete-user-account` edge function (which uses `auth.admin.deleteUser`) instead of just anonymizing profile data
- However, `delete-user-account` requires admin role. We need a new edge function `self-delete-account` that allows a user to delete their own account
- The function will verify the caller is deleting themselves, then use service role to delete via `auth.admin.deleteUser`

**New file: `supabase/functions/self-delete-account/index.ts`**:
- Extract user ID from the JWT token
- Use service role client to call `auth.admin.deleteUser(userId)`
- Cascade delete will handle related data via foreign key constraints

**Update `src/components/settings/DangerZone.tsx`**:
- Call `self-delete-account` edge function instead of just anonymizing
- Sign out and redirect to `/auth` after successful deletion

---

## 3. Fix Removed Org Member Portal (Infinite Loading)

**Problem**: When an enterprise admin removes a user from the organization, the removed user's `organization_id` is set to `null` on their profile. However, if they were on the Enterprise page, the `useEnterprise` hook keeps loading because `profile.organization_id` is now `null` but the component doesn't handle this gracefully. The 60-second profile polling means there's a delay before the client knows they've been removed.

**Fix in `src/hooks/useEnterprise.ts`** (need to check current implementation):
- Ensure the hook returns `loading: false` and `organization: null` when `profile.organization_id` is `null`
- The Enterprise page already redirects to `/enterprise/setup` when `organization` is null, so this should resolve the infinite loading

**Fix in `src/pages/Enterprise.tsx`**:
- Already handles redirect when `!organization` -- the fix is in the hook returning properly

---

## 4. Update `supabase/config.toml` for New Edge Function

Add `verify_jwt = false` for the new `self-delete-account` function (it will handle its own JWT validation).

---

## Technical Summary

| File | Change |
|------|--------|
| `src/hooks/useSubscription.ts` | Remove `hasActiveBonus` premium bypass -- bonus days no longer grant premium tier |
| `src/components/settings/DangerZone.tsx` | Call `self-delete-account` edge function for actual account deletion |
| `supabase/functions/self-delete-account/index.ts` | New edge function: user deletes own account via service role |
| `src/hooks/useEnterprise.ts` | Ensure graceful handling when `organization_id` becomes null (no infinite loading) |
