

# TheraLink — Comprehensive Scan Results & Fix Plan

## Scan Summary

- **Database linter**: Clean (no issues)
- **Security scan**: 5 findings (2 error, 3 warn)
- **Console logs**: 2 forwardRef warnings, 1 React Router deprecation warning

---

## Findings & Fixes

### 1. CRITICAL — Users can join any organization without invite validation

**Problem:** The `organization_members` INSERT policy allows any authenticated user to insert themselves as a member of any org if they know/guess the org UUID. The invite code validation happens only in client-side code (`EnterpriseSetup.tsx`), not enforced at the database level.

**Fix:** Replace the open INSERT policy with a secure RPC `join_organization_via_invite(p_code text)` that:
- Validates the invite code
- Checks seat availability
- Inserts the member row
- Decrements `uses_remaining`
- Updates the user's `profiles.organization_id`

Then drop the permissive INSERT policy on `organization_members` and update `EnterpriseSetup.tsx` to call the new RPC instead of doing direct inserts.

### 2. WARN — message_notifications INSERT allows self-spoofing

**Problem:** The INSERT policy lets any authenticated user insert notifications for themselves with arbitrary `message_type` and `reference_id`, potentially spoofing system messages.

**Fix:** Replace the INSERT policy to only allow `service_role` (all inserts come from triggers which run as `SECURITY DEFINER`). Remove the `auth.uid() = user_id` path.

### 3. WARN — moderator_can_view_profile shows non-active members

**Problem:** The function joins `circles` and `circle_members` without filtering on `cm.status = 'active'`, so moderators can see profiles of users who left or are waitlisted.

**Fix:** Add `AND cm.status = 'active'` to the function's WHERE clause.

### 4. Console — SplashScreen forwardRef warning

**Problem:** `SplashScreen` is passed as a ref target via `Suspense fallback` but doesn't use `forwardRef`. React warns about this.

**Fix:** Wrap `SplashScreen` with `forwardRef`.

### 5. Console — TheraMomentProvider AnimatePresence ref warning

**Problem:** `motion.div` inside `AnimatePresence` triggers a ref warning on the provider's child component.

**Fix:** This is a known framer-motion issue with React 18. No action needed — it's cosmetic and doesn't affect functionality.

### 6. Realtime channel authorization (existing — dismiss)

**Problem:** `realtime.messages` has no RLS. Already dismissed in prior audit — source tables have RLS, and `realtime` is a Supabase-managed schema we cannot modify.

### 7. Therapist applications admin access (existing — dismiss)

**Problem:** Admin can see all therapist applications. This is by design — admins review applications.

---

## Changes

| # | Action | Type |
|---|--------|------|
| 1 | Create `join_organization_via_invite` RPC, drop open INSERT policy | Migration |
| 1 | Update `EnterpriseSetup.tsx` to use new RPC | Code |
| 2 | Restrict `message_notifications` INSERT to service_role only | Migration |
| 3 | Fix `moderator_can_view_profile` to filter active members | Migration |
| 4 | Wrap `SplashScreen` with `forwardRef` | Code |
| 5-7 | Dismiss remaining findings | Security tool |

## Files Modified
- **New migration**: `join_organization_via_invite` RPC + policy changes + function fix
- **`src/pages/EnterpriseSetup.tsx`**: Replace direct insert with RPC call
- **`src/components/SplashScreen.tsx`**: Add `forwardRef`

