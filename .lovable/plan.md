# Check-ins that save, an AI-led Today's Focus, and a cleaner landing page

## What you asked for

1. Check-ins (quick and full) are failing to save.
2. Today's Focus should be genuinely AI-led: cover everything the person wrote, allow more than four actions, mix real-life time-aware steps with Theralink tools, revolve around their focus areas, and always offer "Talk to Thera" when they still feel the same or worse.
3. Remove the internal-looking "for raw" tag on focus actions.
4. Adaptive check-ins: generic for first-timers, then shaped by focus areas and Today's Focus; multi-select allowed everywhere.
5. Landing page: no dashes between sentences, more breathing room in the circled hero area, and the preview card replaced with the second screenshot's design (no name, check-in count never 0).
6. Moment flows: after finishing the first step, going back should move to the next step, not repeat the same one.

## What I verified first

- `check_ins` accepts every column and value the two flows send, and its constraints (mood/stress 1-10, sleep/energy 1-5, mode `flow_v1`, entry_type `check_in`) are all satisfied by the current code.
- Row-level security on `check_ins` is a single owner policy (`auth.uid() = user_id`) — nothing structurally blocks a valid insert.

So the save failure is **not** a schema or policy mismatch. The most likely cause is a stale or missing session at insert time (the error path already logs the real Supabase error). The diagnosis is unconfirmed, so step 1 is to capture the actual error rather than guess.

## Plan

### 1. Check-in saving (first, because everything else depends on it)
- Reproduce both flows in the browser with a real session and read the exact Supabase error from console and network.
- Fix the confirmed cause. If it is session-related, refresh/validate the session before insert and retry once, keeping all answers intact.
- Replace the generic "Could not save" toast with the real reason, and never lose typed answers on failure.

### 2. Today's Focus, AI-led end to end
- Rewrite the `generate-focus-plan` prompt contract so the model must:
  - address **every** distinct concern the person wrote, with no cap of four actions (variable-length plan, typically 3-7);
  - mix time-aware real-life steps ("before your 2pm meeting, step outside for five minutes") with Theralink tools;
  - treat saved focus areas as the standing goal the plan orbits, and today's written check-in as the day's priority;
  - always include a "Talk to Thera" action when the person reports feeling the same or worse;
  - keep the existing rule that acute-crisis content only appears on an explicit safety signal, never from a Carrying tag.
- Make the card render variable-length plans, real progress (never a phantom 0), and drop the `for {concern}` chip that produces "for raw".

### 3. Adaptive check-in
- Keep the generic path for people with little history.
- Once there is enough signal, derive the questions from focus areas plus the current Today's Focus plan.
- Allow multi-select (more than two) on every choice step that is conceptually multi-answer.

### 4. Landing page
- Strip dashes used as sentence connectors across the landing components and the landing copy file.
- Add vertical spacing and separation to the hero CTA block (support link, sign-in link, privacy note, free/worldwide line) so it stops feeling cramped.
- Rebuild the hero preview card to match the second screenshot: greeting without a personal name, weekly check-in tracker with a real non-zero count, and the quick check-in faces row.

### 5. Moment flows
- Fix step progression so completing a step and returning advances to the next step instead of reopening the same one.

## Technical notes

- Files in scope: `src/pages/CheckInFlow.tsx`, `src/components/dashboard/QuickCheckInCard.tsx`, `supabase/functions/generate-focus-plan/index.ts`, `src/hooks/useFocusActionPlan.ts`, `src/components/dashboard/YourPathTodayCard.tsx`, `src/components/landing/editorial/EditorialHero.tsx`, `src/components/landing/editorial/HeroPreviewCards.tsx`, landing client sections and `src/i18n/locales/en/landing.json`, and the moment step runner.
- No database schema changes are needed.
- Verification: type check, focused tests, and a browser pass over check-in save, Today's Focus rendering, and the landing hero.
