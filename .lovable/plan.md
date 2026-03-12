
## Root Cause

When a user joins an organisation via invite code in `EnterpriseSetup.tsx`, the code updates `profiles.organization_id` in the DB and inserts into `organization_members`, but **never calls `refreshProfile()`**. 

The `checkOrgLicense` effect in `subscription-context.tsx` depends on `profile?.organization_id` changing in the React state — since the profile isn't refreshed, `isOrgMember` stays `false` and premium features remain locked until the user does a hard reload.

## Fix: Two changes

### 1. Call `refreshProfile()` after joining an org — `src/pages/EnterpriseSetup.tsx`

After successfully inserting into `organization_members` and updating `profiles`, add a `refreshProfile()` call before the `navigate('/enterprise', ...)`. This updates the React profile state, which triggers `subscription-context.tsx`'s `checkOrgLicense` effect and sets `isOrgMember = true` immediately.

```typescript
// After seat increment (line ~339)
await refreshProfile();  // ← ADD THIS
navigate('/enterprise', { state: { justCreated: true } });
```

Also import `refreshProfile` from `useAuth()` at the top of that component.

### 2. Add a safety re-check trigger in `subscription-context.tsx`

Also add `checkSubscription` to the `isOrgMember` dependency picture — when `isOrgMember` becomes `true`, call `checkSubscription()` to sync the full subscription state including `isPremium`. Currently the org check and subscription check are in two separate silos and don't react to each other.

Concretely: merge the org membership check into a single `useEffect` that also calls `checkSubscription()` after determining `isOrgMember`, so `isPremiumFinal` is fully re-evaluated in one pass.

## Files Changed

| File | Change |
|---|---|
| `src/pages/EnterpriseSetup.tsx` | Import `refreshProfile` from `useAuth()`, call it after successful join before navigating |
| `src/lib/subscription-context.tsx` | After setting `isOrgMember(true)`, call `checkSubscription()` to force a full premium re-evaluation |
