
# TheraLink: onboarding flow, dashboard cleanup, and real demo clients

This plan covers seven connected fixes. Grouped so each section maps to one of your asks.

## 1. Stop therapist dashboard flash before onboarding

**Problem:** Right after signup, `Dashboard` mounts (client view) for a frame before the role/onboarding check redirects to therapist intake.

**Fix:**
- Add a `useAuthReady` + `useRoleAndOnboarding` gate in `src/App.tsx` route guards.
- New `<TherapistRouteGuard>` wrapping any client-facing route: while role is `therapist` and `therapist_applications.status !== 'approved'` (or intake incomplete), render a full-screen splash (TheraLink logo + spinner) and `<Navigate replace to="/therapist/intake">` — never mount `Dashboard`.
- Mirror guard on `/` so newly signed-up therapists go: Account Created → Splash → `/therapist/intake`, with no dashboard mount in between.
- Use `replace` navigation so back button doesn't return to the flash route.

## 2. Persist & auto-fill therapist intake (image 1)

**Problem:** Re-opening intake shows empty fields even when the therapist already filled them.

**Fix:**
- On mount of `TherapistIntake.tsx`, fetch the existing draft from `therapist_applications` (latest row by `user_id`) **and** from `profiles` (public_* discovery fields added last turn).
- Hydrate every step's local state from that fetch (license type/number/region/expiry, years, languages, bio, photo, fees, availability, qualifications, accreditation, etc.).
- Auto-save partial drafts on `Next` instead of only at submit, so navigating away and back resumes exactly where they left off.
- Apply same hydration to the Settings → Discoverability section so the two stay in sync.

## 3. Logo: always TheraLink wordmark, bold

- Replace the heart-icon-only header in `TherapistIntake.tsx` (and any other place still showing the small logo) with the standard `<TheralinkLogo />` component used on the main app header, set to bold weight.
- Audit `src/components/**` for any `Heart`-only branding usage on auth/onboarding/empty states; swap to the wordmark.

## 4. Merge dashboard onboarding cards (images 2, 3, 4)

**Problem:** Three cards compete: "TheraLink now understands more of life", "Welcome to TheraLink", "Your first journey".

**Fix in `src/pages/Dashboard.tsx` + first-day checklist component:**
- Remove the standalone "Welcome to TheraLink" card and the standalone "Your first journey" pill.
- Replace with **one unified card** `<FirstJourneyCard />`:

  ```
  WELCOME TO THERALINK
  This is your private support space.
  Let's understand what's been weighing on you lately
  so we can personalise your experience.

  Your first journey (n/4)
   ◯ Tell us what you're carrying
   ◯ Complete your first check-in
   ◯ Write your first reflection
   ◯ Build your support profile

  [ Continue journey → ]   (deep-links to next incomplete step)
  ```
- "Show me what to do first" now opens the same card's next step (not just check-in).
- Hide "TheraLink now understands more of life" until **all 4 first-journey steps complete**, then show it once as the personalization upsell. After dismissal, never re-show.
- Card auto-dismisses when 4/4 done; dashboard then shows the normal greeting + Today's Focus as the top card.

## 5. Peer Circles not showing

- Audit the Circles list query in `src/pages/...` (likely `Circles.tsx`/hook). Check RLS on `circles` + `circle_members`: previously a recursive policy was a known issue.
- Verify the client query passes a valid `auth.uid()` (this also benefits from the `useAuthReady` gate from §1, which currently runs queries before session restore).
- Add an empty-state with a "Browse available circles" CTA when the user has no memberships but circles exist.

## 6. Seed 3 demo clients into real client tables (Sarah / James / Emma)

**Goal:** demo experience uses the same UI and tables as real clients, so therapists navigate them identically.

**Migration (`seed_therapist_demo_clients`):**
- Add `is_demo BOOLEAN DEFAULT false` to `profiles`, `therapist_clients`, `check_ins`, `journal_entries`/`pattern_reflections`, `ai_insights`, `risk_flags`, `pre_session_digests` so demo rows are taggable and removable in one shot.
- New table `demo_client_seeds` (template definitions for Sarah/James/Emma: name, age, cadence, 30 days of check-ins, journals, AI insights, risk flags, digest text).
- New RPC `seed_demo_clients_for_therapist(therapist_id uuid)`:
  1. Creates 3 synthetic `profiles` rows (`is_demo=true`, display names "Sarah M. (Demo)", "James R. (Demo)", "Emma L. (Demo)").
  2. Inserts `therapist_clients` rows linking them.
  3. Inserts 30 days of `check_ins`, `pattern_reflections`/journals, `ai_insights`, `risk_flags`, and one `pre_session_digests` row per client, matching each persona:
     - **Sarah** — Anxiety & Overthinking: frequent check-ins, oscillating mood 4–7, journals on overthinking/work/relationships, AI insight: recurring anxiety pattern.
     - **James** — Low Mood & Burnout: declining engagement gaps, mood 5→3, journals about exhaustion/withdrawal, AI insight: deterioration + burnout markers, risk flag elevated.
     - **Emma** — Improving Progress: consistent daily check-ins, mood 4→7, journals showing growth/coping, AI insight: positive trend + effective strategies.
- New RPC `remove_demo_clients_for_therapist(therapist_id uuid)` deleting every `is_demo=true` row linked to that therapist (cascades via FKs).
- Trigger on `therapist_applications` set to `approved`: call `seed_demo_clients_for_therapist` if no demo rows exist yet.

**Frontend:**
- Delete `src/data/demoTherapistClient.ts`, `src/pages/TherapistDemoClient.tsx`, `src/pages/TherapistDemoClientExperience.tsx`, `src/components/therapist/demo/*` — no separate UI.
- Demo clients now appear in the real Therapist client list; clicking them opens the real client detail page.
- `TherapistWelcome.tsx`: change CTAs to:
  - "See a sample client" → navigates to the real client detail route for Sarah's demo id.
  - "View the client experience" → opens the real client dashboard in a read-only "viewing as client" preview (`?preview=demo-sarah`) using existing client pages.
- Add a **"Demo"** badge component shown on any list/detail view when `client.is_demo === true`, plus a **"Remove demo clients"** action in Therapist Settings calling `remove_demo_clients_for_therapist`.
- Auto-hide demo clients in the list once the therapist has ≥1 real client (toggleable in Settings).

## 7. Misc cleanups noted in your message

- "Show me what to do first" button now drives the unified first-journey card, not check-in only.
- Header bell + welcome card visual conflict (image 4): welcome card no longer overlaps the bell because it's now a single card with proper top margin under the header.

## Technical details

- Files edited: `src/App.tsx`, `src/pages/Dashboard.tsx`, `src/pages/TherapistIntake.tsx`, `src/pages/TherapistWelcome.tsx`, `src/components/dashboard/FirstDayChecklist*.tsx`, `src/components/therapist/TherapistEmptyState.tsx`, `src/components/therapist/TherapistSidebar.tsx`, circles page/hook.
- Files created: `src/components/dashboard/FirstJourneyCard.tsx`, `src/components/therapist/DemoBadge.tsx`, `src/hooks/useAuthReady.ts`, `src/hooks/useTherapistOnboardingGate.ts`, `src/components/SplashScreen.tsx` (if not already present).
- Files removed: demo client page + data + components from §6.
- Migration: adds `is_demo` columns, `demo_client_seeds` table, two RPCs, approval trigger, GRANTs + RLS so therapists only see their own demo rows.
- RLS for new columns: existing therapist-can-view-client policies already cover demo rows since they're linked via `therapist_clients`.

## Out of scope (ask if you want these too)
- Changing the actual visual design of client cards beyond the merged welcome card.
- Building a Settings UI for hiding individual demo clients (only bulk remove is included).
