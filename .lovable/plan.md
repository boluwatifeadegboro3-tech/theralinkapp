

# Fix: Glitchy Features and Race Conditions

## Problem
Users intermittently see broken features because:
1. The auth system tells the app "loading is done" before profile and role data have actually loaded
2. If any single component crashes, the entire app shows an error screen
3. Data fetches on pages like Circles silently fail, leaving empty/stale data

## Changes

### 1. Fix Auth Loading Race Condition
**File: `src/lib/auth.tsx`**

The current code sets `loading = false` immediately, then fetches profile/role data in the background via `setTimeout`. This means the Dashboard and other pages start rendering before they know the user's role or profile.

Fix: Only set `loading = false` after `fetchProfile` completes (both in the initial `getSession` call and the `onAuthStateChange` handler). Remove the `setTimeout` wrapper.

### 2. Add Page-Level Error Boundaries
**New file: `src/components/PageErrorBoundary.tsx`**

Create a lightweight error boundary component that can wrap individual page sections (dashboard cards, circle cards, etc.) so one broken component doesn't crash the whole page. It shows a small "Something went wrong - Retry" message instead of a full-page error.

**Modified files: `src/pages/Dashboard.tsx`, `src/pages/Circles.tsx`**

Wrap key sections (the insights row, circle cards, quick action hub) in `PageErrorBoundary` so failures are isolated.

### 3. Add Error Handling to Circles Data Fetch
**File: `src/pages/Circles.tsx`**

Wrap the `fetchData` function in a try-catch block so network failures are caught and shown to the user via a toast, instead of silently leaving data empty.

### 4. Add Loading States for Profile-Dependent Components
**File: `src/pages/Dashboard.tsx`**

Add a guard so profile-dependent sections (like `QuickActionHub`, premium gates, therapist banners) don't render until `profile` is fully loaded, preventing flickers and broken conditional rendering.

---

## Technical Details

### Auth fix (`src/lib/auth.tsx`)
```
// BEFORE (broken):
onAuthStateChange -> setUser -> setTimeout(fetchProfile) -> setLoading(false)
// Profile loads AFTER loading=false

// AFTER (fixed):
getSession -> setUser -> await fetchProfile -> setLoading(false)
onAuthStateChange -> setUser -> fetchProfile (no setTimeout, non-blocking for ongoing changes)
```

Key changes:
- In the initial `getSession` block: `await fetchProfile()` before `setLoading(false)`
- In `onAuthStateChange`: remove `setTimeout`, call `fetchProfile` directly (loading is already false at this point, so it's a background refresh)
- Add `isMounted` guard to prevent state updates after unmount

### PageErrorBoundary (`src/components/PageErrorBoundary.tsx`)
- Small React class component with a compact inline fallback
- Shows "This section couldn't load" with a Retry button
- Accepts an optional `fallback` prop for custom error UI
- Resets error state on retry

### Circles error handling (`src/pages/Circles.tsx`)
- Wrap `fetchData` body in try-catch
- On error, show a toast: "Couldn't load circles. Pull to refresh or try again."
- Add a `dataLoading` state so a spinner shows during initial fetch

### Dashboard guards (`src/pages/Dashboard.tsx`)
- Add `if (!profile)` checks before rendering profile-dependent sections
- Already partially done but some components like `QuickActionHub` and `TherapistConnectionBanner` render before profile is ready

