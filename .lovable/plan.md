

## Three Changes

### 1. Therapists Can Use TheraLink Without Clients
Currently the platform assumes therapists will invite clients. The therapist portal already works without clients (dashboard, tasks, admin, settings all function). The main gap is messaging — the empty states in Clients tab and Dashboard should feel empowering rather than incomplete. We'll update empty states to emphasize that the tools work standalone (notes, session prep templates, task management, availability) and that inviting clients is optional.

**Files:**
- `src/components/therapist/ClientsTab.tsx` — update empty state copy: "You can use TheraLink to organise your practice even without connected clients. Invite clients when you're ready."
- `src/pages/Therapist.tsx` — ensure Dashboard renders fully even with 0 clients (it already does, just verify KPI cards show zeros gracefully)

### 2. Welcome Tours Show First 3 Visits (Not Just Once)

Both `AppTour` (client) and `TherapistOnboardingTour` use a boolean localStorage flag — once dismissed, never shown again. Change both to use a **visit counter**: store the count of times shown, and display the tour on visits 1, 2, and 3 only.

**Files:**
- `src/components/onboarding/AppTour.tsx` — change `TOUR_KEY` logic: instead of checking `TOUR_PENDING_KEY`, track `theralink_tour_show_count` (increment on each dashboard visit, show if count <= 3)
- `src/components/therapist/TherapistOnboardingTour.tsx` — same pattern: track `therapist_tour_show_count`, show if <= 3
- `src/components/onboarding/GettingStartedChecklist.tsx` — update to work with new counter-based approach

### 3. Benefit Blocks Show Only When "I'm a therapist" Is Selected

Currently the 3 benefit blocks (Reduce admin load, Support clients, Grow your practice) and the "Built for..." line are always visible. Move them inside the `audience === 'therapist'` conditional block so they only appear when the therapist toggle is active.

**Files:**
- `src/pages/Landing.tsx` — move lines 355-373 (the benefit blocks section) inside the `{audience === 'therapist' && ( ... )}` block (after line 376), before the ProblemSection

### 4. Update Tour Content to Match New Architecture

The therapist tour still references "Activity view in the sidebar" and old 7-view navigation. Update steps to reflect the consolidated 5-view layout:
- Step 4: "Between-Session Activity" → reference the Clients > Activity tab instead of sidebar
- Step 5: "Insights & Session Prep" → reference Clients > Prep tab

The client tour content is already accurate.

**Files:**
- `src/components/therapist/TherapistOnboardingTour.tsx` — update STEPS content

### Summary of file changes

| File | Change |
|---|---|
| `src/pages/Landing.tsx` | Move benefit blocks inside therapist audience conditional |
| `src/components/onboarding/AppTour.tsx` | Counter-based show logic (3 visits) |
| `src/components/therapist/TherapistOnboardingTour.tsx` | Counter-based show logic (3 visits) + update step copy |
| `src/components/therapist/ClientsTab.tsx` | Update empty state messaging for standalone use |
| `src/components/onboarding/GettingStartedChecklist.tsx` | Adapt to counter-based tour trigger |

