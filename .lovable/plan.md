

## Fix Subscription Blank Page: Move to Shared Context

### Root Cause

`useSubscription()` is used in 15+ components across the app. Each creates its own state and fires its own `check-subscription` edge function call. On a page like Dashboard, this results in 7+ simultaneous API calls that race against each other and the auth session refresh. The blank page happens because some components show loading skeletons or nothing while their individual subscription check resolves.

### Solution

Wrap subscription state in a **SubscriptionContext** (similar to how auth works with `AuthProvider`), so the subscription is checked **once** and the result is shared across all components.

### Changes

#### 1. New file: `src/lib/subscription-context.tsx`

Create a `SubscriptionProvider` and update `useSubscription` to read from context:
- Move all the state and logic from the current `useSubscription` hook into the provider
- The provider calls `check-subscription` once on mount and refreshes every 60 seconds
- All child components get the same shared state instantly -- no duplicate API calls
- Export a new `useSubscription()` that reads from context (same API, drop-in replacement)

#### 2. Update `src/App.tsx`

Wrap the app with `<SubscriptionProvider>` inside `<AuthProvider>` so it has access to auth state.

#### 3. Delete logic from `src/hooks/useSubscription.ts`

Replace the hook body with a simple context consumer that calls the new context. The hook name and return type stay the same, so **no other files need to change** -- all 15+ consumers keep working as-is.

### What This Fixes

- Subscription checked **once** instead of 7+ times per page load
- No more blank page from racing API calls
- Faster page loads (1 API call instead of many)
- Loading state resolves once for the whole app

### Files

| File | Action |
|------|--------|
| `src/lib/subscription-context.tsx` | **New** -- SubscriptionProvider with shared state |
| `src/hooks/useSubscription.ts` | Simplify to read from context (same exported API) |
| `src/App.tsx` | Add `SubscriptionProvider` wrapper |

No database or edge function changes needed. All existing component imports remain unchanged.

