

## Goal
Therapist applicants should NOT have to complete the client onboarding flow (mood baseline, eligibility consent, focus areas, etc.) just to access the dashboard while waiting for approval. They should land somewhere appropriate immediately after signup.

## Current state
After Step 1 of `/therapist-signup` creates their account, applicants who later log in at `/auth` get pushed through `/onboarding` (the client wellness intake) because `profiles.onboarding_completed = false`. That's the wrong flow for clinicians.

## Approach
Mark therapist applicants so the client onboarding is bypassed, and route them to a dedicated **"Application Pending"** screen instead of the standard client dashboard.

### Changes

**1. Detect therapist applicants**
- After Step 1 of `/therapist-signup` creates the auth user + `therapist_applications` row, also set `profiles.onboarding_completed = true` and add a flag (reuse `profiles.is_therapist_applicant boolean` — add via migration if not present) so we can identify them post-login.

**2. New page: `/therapist-pending`**
- Clean status screen showing: "Application received — under review", their submitted credentials summary, expected review time, link to contact support, sign-out button.
- If application status flips to `approved` → auto-redirects to `/therapist`.
- If `rejected` → shows reason + re-apply CTA.

**3. Route guard in `App.tsx` / auth redirect logic**
- On login, check: does this user have a `therapist_applications` row with status `pending` or `rejected`?
  - Yes → redirect to `/therapist-pending` instead of `/onboarding` or `/dashboard`.
  - Approved → `/therapist`.
  - No application at all → existing client flow.

**4. Skip client onboarding redirect**
- In whichever component currently checks `onboarding_completed` and pushes users to `/onboarding`, add an early-exit when the user has a pending/rejected therapist application.

### Files to modify
- `src/pages/TherapistSignup.tsx` — after Step 1 success, mark profile as therapist applicant and skip client onboarding flag.
- `src/pages/TherapistPending.tsx` *(new)* — status screen with live application status.
- `src/App.tsx` — register `/therapist-pending` route.
- `src/pages/Auth.tsx` (or wherever post-login redirect lives) — branch on therapist application status.
- `src/pages/Onboarding.tsx` — early redirect to `/therapist-pending` if user is an applicant.
- Migration: add `is_therapist_applicant boolean default false` to `profiles` (only if a simpler check via `therapist_applications` table isn't sufficient — I'll prefer querying `therapist_applications` directly to avoid a migration).

### DB note
No schema change needed — we can derive applicant status from the existing `therapist_applications` table (`status in ('pending','rejected','approved')`). One small `select` on login is enough.

### UX note
The pending screen explicitly tells therapists: "You don't need to fill out the client wellness intake — that's only for people seeking support." This avoids confusion.

