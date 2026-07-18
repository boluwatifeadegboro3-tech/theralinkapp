## Fixes

### 1. Approved therapists shouldn't keep seeing the "Welcome to the network" screen
`/become-therapist` isn't wrapped in `AuthenticatedRedirect`, so an already-approved therapist who lands on that URL (footer link, marketing link, remembered URL) always sees the "Application Approved / Open Therapist Console" panel again.

Fix in `src/pages/BecomeTherapist.tsx`: after the existing application is loaded, if `existingApplication.status === 'approved'`, `navigate('/therapist', { replace: true })` immediately instead of rendering the approval card. Approved therapists go straight into the console; only pending / rejected / no-application users still see the page.

### 2. Therapist pricing & subscriptions aren't discoverable
`TherapistSubscriptionCard` (Starter / Pro / annual pricing) and `SubscriptionStatusBanner` are only reachable through the `admin` view in `src/pages/Therapist.tsx`. On mobile, `TherapistBottomNav` doesn't include Admin, and the Profile view has no link to it, so most therapists never see pricing.

Fix:
- Rename the sidebar item `admin` → `Billing & Plan` (icon: `CreditCard`) in `src/components/therapist/TherapistSidebar.tsx` so it's obviously where subscriptions live. Keep the same `admin` view key so URLs/tests stay stable.
- Add a "Billing & Plan" entry point on mobile: add a small `Billing & Plan` card/link inside the Profile view (`TherapistProfileView` — the component rendered for the `profile` case in `Therapist.tsx`) that calls `setActiveView('admin')`. This keeps the 5-item bottom nav unchanged but gives mobile therapists a clear path to pricing.
- On the therapist dashboard (home view), if `useTherapistSubscription` reports the therapist is on the free tier, show a compact "View plans" link/banner that routes to the `admin` view. This makes pricing visible without hunting.

### 3. "Back to Dashboard" from `/my-therapist` after accepting an invite
`MyTherapist.tsx` uses `SmartBackButton`, which calls `navigate(-1)` when `canGoBackInApp()` is true. After accepting an invitation the user's previous entry is `/invite/<token>`, which auto-navigates back to `/my-therapist` — so the back button appears to do nothing / loop.

Fix in `src/pages/MyTherapist.tsx`: replace the `SmartBackButton` in the header with a plain `Button` that always does `navigate('/dashboard')`. The label already reads "Back to Dashboard", so explicit navigation matches the label and avoids the invite-page loop.

## Out of scope
- No changes to invitation acceptance RPCs, subscription pricing, or Stripe checkout flow.
- No redesign of the therapist console layout beyond the sidebar label + one new profile link + one dashboard hint.