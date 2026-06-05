# First Day Guide — Merges With Current Flow

This is purely additive. The existing 7-step onboarding, life-experience taxonomy, focus-area engine, and dashboard architecture all stay in place. We add a mood step, reframe one card, replace the one-shot welcome modal with a persistent checklist, and add purpose headers + "what next?" footers across feature pages.

## 1. Onboarding — add a mood step (small change)
- Insert a new step between Life Experiences and Eligibility in `src/pages/Onboarding.tsx`:
  - "How are you feeling today?" with 1–10 slider + three quick chips (Okay / Struggling / Overwhelmed).
  - Save into the existing `check_ins` table as the user's first check-in so the dashboard immediately reflects it.
- Light copy pass on Step 1 welcome and the life-experience step header ("What are you carrying right now?").

## 2. Replace the welcome modal with a persistent "Start Here" card
- Repurpose `src/components/onboarding/GettingStartedChecklist.tsx` from a one-shot modal into a dashboard card pinned at the top of `Dashboard.tsx` for **7 days after signup** OR until all items are checked.
- Items, each linking to its real route and auto-checking on completion:
  1. Complete today's check-in (`/check-in`) — checked when `check_ins` has any row
  2. Meet a Companion (`/companions`) — checked when `user_tool_entries` has any companion read
  3. Try a grounding skill (`/skills` or `/tools`) — checked on first skill entry
  4. Write a journal entry (`/journal`) — checked on first `reflections` row
  5. Explore a Circle (`/circles`) — checked on first visit
- Progress label "X / 5 completed", dismissible with confirm.
- Personalised order: items matching the user's focus areas float to the top (reuse `scoreByLens` from `src/lib/focusLens.ts`).

## 3. Purpose header on every feature page
- New tiny shared component `src/components/layout/PagePurpose.tsx` — eyebrow + one-line description.
- Add to: `Companions.tsx`, `Journal.tsx`, `SkillLibrary.tsx` / `TherapeuticTools.tsx`, `Circles` page, `CheckIn.tsx`, `Reflections.tsx`, `Memory.tsx`.
- Copy per your spec (Companions / Journal / Skills / Circles / Check-ins).

## 4. "What would you like to do next?" footer (no dead ends)
- New shared component `src/components/layout/NextStepFooter.tsx` rendered at the bottom of every feature page's scroll container.
- Suggestions are **focus-area aware**: it uses `useFocusLens` to pick the 3–4 most relevant next actions from a fixed pool (Continue / Check in / Journal / Companion / Skill / Circle), always omitting the page the user is currently on.
- Same component used everywhere → consistent feel, no per-page logic.

## 5. Personalisation already wired
No new engine needed. `useFocusAreas` + `focusLens` already power dashboard suggestions, companions sort, and skill ranking. The new mood step + checklist + footer simply feed off the same lens, so personalisation extends automatically.

## What does NOT change
- Therapist onboarding, invite codes, external client invites — untouched.
- Existing focus-areas / life-experience taxonomy — same data, new label.
- `AppTour`, `WelcomeBackModal`, `Week4ReflectionModal` — stay as-is.
- Dashboard layout, RLS, auth, routing — unchanged.

## Files touched
- `src/pages/Onboarding.tsx` (add mood step)
- `src/components/onboarding/GettingStartedChecklist.tsx` (modal → persistent card)
- `src/pages/Dashboard.tsx` (mount the card at top)
- New: `src/components/layout/PagePurpose.tsx`, `src/components/layout/NextStepFooter.tsx`
- ~7 feature pages get a 2-line import + 2 component placements each
- New hook `src/hooks/useFirstDayChecklist.ts` to compute completion state from existing tables

## Out of scope (flag for later if you want them)
- Translating new strings into the 15 i18n locales (English-only first pass).
- Tracking dashboard analytics for checklist completion rate.
- A/B testing the mood step against skipping it.
