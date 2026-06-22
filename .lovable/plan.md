# Therapist "Aha in 60 seconds" Onboarding

Goal: a new therapist sees outcomes and a populated demo dashboard immediately after signup — not an empty state, not feature lists.

## What we build

### 1. New welcome screen — `/therapist/welcome`
Shown automatically the first time a therapist lands in the console (flag stored on `profiles.therapist_welcome_seen_at`). Skippable, replayable from the help menu.

Two stacked panels on one scrollable screen:

**Panel A — "What TheraLink helps you do"**
Four outcome rows with check icons:
- See how clients are doing between sessions
- Spot deterioration before the next appointment
- Track mood, stress, sleep and reflections over time
- Reduce time spent gathering updates at the start of sessions

**Panel B — Time-saved framing**
A single line, large:
> "Therapists save ~10–15 minutes per session by reading TheraLink's pre-session digest instead of asking clients to recap."

Primary CTA: **"See a sample client →"** (goes to demo client view)
Secondary: **"View the client experience"** (opens demo check-in flow)
Tertiary text link: **Skip to my console**

### 2. Demo client "Sarah" — `/therapist/demo-client`
A hard-coded read-only client detail view (no DB writes). Visually identical to a real `ClientDetailPanel` so the therapist sees exactly what they'd get with a real client. Banner at top: "Demo client · Read-only example. Add a real client when you're ready."

Sections, in order:

1. **Header strip** — Sarah M. · Last check-in: 4h ago · Risk: Moderate (was Low) · Sessions: weekly
2. **At-a-glance trend cards** —
   - Mood: ↓ 25% this week (sparkline)
   - Stress: ↑ High (sparkline)
   - Sleep: 7h → 4h
3. **"What you'd know before today's session" card** (the session-saving insight)
   - Reported anxiety 4 times this week
   - Sleep decreased from 7h to 4h
   - Mentioned work stress in 3 reflections
   - Risk level: Low → Moderate
4. **Recent journal entry** — "I've been struggling with work and haven't been sleeping."
5. **AI insight box** — "Client has reported worsening mood and increased stress for 5 consecutive days. Consider opening the session with a check on sleep and workload."
6. **Time-saved footer** — "Reading this digest = ~12 minutes saved at the start of your session."

CTAs at bottom: **Add my first real client** · **View the client experience** · **Go to my console**

### 3. Client experience preview — `/therapist/demo-client-experience`
Read-only walkthrough of what a client sees: a static mock of the daily check-in (mood/stress sliders disabled) → a journal entry screen → the "Today's Focus" card. Each step has Next/Back. End screen: "This is what your clients see. Ready to invite one?" with **Add my first client** CTA. No data is written.

### 4. Wire into existing console
- `Therapist.tsx`: on mount, if `profile.therapist_welcome_seen_at` is null and role is therapist, redirect to `/therapist/welcome`. Mark seen on continue/skip.
- Replace `TherapistEmptyState.tsx` copy to point to the demo client first: "Not sure what TheraLink does for you? **See a sample client →**" above the existing "Add your first client" CTA. (Keep the existing add-client button.)
- Add a persistent small link "View sample client" in the therapist sidebar footer so they can re-enter the demo any time.

## Technical details

- **No DB schema for demo data.** Sarah and her metrics live in `src/data/demoTherapistClient.ts` as a typed constant. Pure frontend — zero RLS surface, zero cost.
- **One new column** via migration: `profiles.therapist_welcome_seen_at TIMESTAMPTZ`. Used only to auto-redirect once.
- **Routes** added to `App.tsx`: `/therapist/welcome`, `/therapist/demo-client`, `/therapist/demo-client-experience`. All gated to `userRole === 'therapist' | 'admin'`.
- **Reused components**: existing trend chart, risk badge, pre-session digest card, journal entry card — fed from the demo constant instead of queries. We do this by adding optional `data` props (or a `mock` prop) where needed, defaulting to current query behavior. No business logic changes for real-client paths.
- **i18n**: all copy in `src/i18n/locales/en/therapist.json` under a new `demoOnboarding` namespace key. Other locales get English fallback for now (existing pattern).

## Files

**New**
- `src/pages/TherapistWelcome.tsx`
- `src/pages/TherapistDemoClient.tsx`
- `src/pages/TherapistDemoClientExperience.tsx`
- `src/data/demoTherapistClient.ts`
- `src/components/therapist/demo/OutcomesList.tsx`
- `src/components/therapist/demo/SessionSavingsCard.tsx`
- one migration adding `profiles.therapist_welcome_seen_at`

**Edited**
- `src/App.tsx` — three routes
- `src/pages/Therapist.tsx` — first-visit redirect
- `src/components/therapist/TherapistEmptyState.tsx` — add "See a sample client" link
- `src/components/therapist/TherapistSidebar.tsx` — footer "View sample client" link
- `src/i18n/locales/en/therapist.json` — demoOnboarding strings
- a couple of existing display cards to accept optional `data` prop for mock mode

## Out of scope
- Real seeded demo data in the DB
- Marketing landing copy (separate request)
- Any change to client-facing flows — the "client experience" preview is a non-functional mock
