
## Three Bugs to Fix

### Bug 1: Therapist signup → wrong redirect (normal dashboard instead of therapist console)
**Root cause**: In `BecomeTherapist.tsx`, `handleApplicationSuccess()` just sets local state showing "Application Pending". The user is never redirected to `/therapist`. The real problem is deeper: when a user *signs up* via `/auth?redirect=/become-therapist`, after signup they land on `/onboarding`, then `/dashboard` — not the therapist console.

The flow should be:
1. After application is **approved** by admin → `user_roles` gets `therapist` role → user visits `/therapist`
2. But users who just submitted their application (pending) should land on a dedicated "your application is being reviewed" page, NOT the normal user dashboard

**Fix**: In `BecomeTherapist.tsx`, after successful application submission, also navigate the user to `/dashboard?therapist_applied=true` and show a persistent banner there. More importantly, fix the `Therapist.tsx` guard — currently it checks `userRole !== 'therapist' && userRole !== 'admin'` which is correct, but the `BecomeTherapist` page needs to redirect approved applicants to `/therapist` immediately after load (it already does this in the approved card — this works). The real missing piece is: **when the redirect param is present** on the auth page, honor it post-onboarding.

In `Auth.tsx` the post-login redirect is hardcoded to `/dashboard` or `/onboarding` — it ignores `?redirect=` params. Fix: read the `redirect` search param and use it after login/signup completes.

Additionally, add an RLS-safe check: after application submission succeeds, if `status === 'approved'` navigate to `/therapist`. For pending status, navigate back to the become-therapist page with the existing "pending" UI.

### Bug 2: Google OAuth 404 on theralinkapp.me
**Root cause**: The PWA service worker has `navigateFallbackAllowlist: [/^\/(?!api\/).*/]` which allows all non-API paths through the service worker's navigation fallback. The Lovable OAuth callback uses `/~oauth` route — the `~` prefix is NOT covered by the allowlist regex (it only matches `/` followed by non-`api`). The regex `/^\/(?!api\/). */` would match `/~oauth` but the SW is intercepting the OAuth redirect on `theralinkapp.me` and serving the cached `index.html` instead of letting the network handle it.

**Fix**: Add `navigateFallbackDenylist: [/^\/~oauth/]` to the workbox config in `vite.config.ts`. This prevents the service worker from intercepting Lovable's OAuth callback route, letting it pass through to the network.

### Bug 3: "I'll explore later" creates overlap with Spiraling + Upgrade buttons
**Root cause**: When "I'll explore later" is clicked in `GettingStartedChecklist.tsx`, `handleDismissModal()` sets `showModal = false` and `showPill = true`. The pill renders at `bottom-24 md:bottom-8` with `z-40`. The `EmergencyRegulationButton` is at `bottom-36 right-4 z-50` and the mobile nav is behind it. The pill is a centered element that overlaps the floating "I'm Spiraling" button and any subscription upgrade badge.

**Fix**: Increase the pill's bottom offset so it sits above the emergency button layer. Change the pill positioning from `bottom-24 md:bottom-8` to `bottom-44 md:bottom-8` (above the spiral button at `bottom-36`). Also add a small delay before showing the pill so the modal exit animation completes cleanly before the pill appears, preventing the visual stacking effect shown in the screenshot.

---

## Files to Change

| File | Change |
|---|---|
| `vite.config.ts` | Add `navigateFallbackDenylist: [/^\/~oauth/]` to workbox config |
| `src/components/onboarding/GettingStartedChecklist.tsx` | Change pill `bottom-24` → `bottom-48` on mobile, add 300ms delay before showing pill |
| `src/pages/Auth.tsx` | Read `?redirect=` param and navigate there (if safe internal path) after login/signup instead of always going to `/dashboard` |
| `src/pages/BecomeTherapist.tsx` | After successful application submit, navigate to `/therapist` if approved; navigate back to `/become-therapist` with pending state otherwise. Also honor redirect param. |

## RLS Assessment
The existing RLS policies for `therapist_applications` and `therapist_clients` are correct:
- Users can insert/view their own applications ✓
- Only admins can update application status ✓
- Therapists can manage their own client relationships ✓
- No missing policies for the therapist role assignment flow ✓

No database changes needed.
