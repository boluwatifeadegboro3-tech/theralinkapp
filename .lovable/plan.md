# Plan

Two focused changes to the client dashboard. No backend or business-logic changes.

## 1. Today's Focus — stop defaulting to "Companion"

File: `src/hooks/useTodaysFocus.ts`

Right now the steady-state branch (no unfinished read, no dominant tag) always sends the user to a Companion read with copy "Built around X". That's why the card on the phone reads "Built around overwhelm and a busy mind → Meet your Overwhelm Companion".

Rotate the steady-state suggestion across multiple modalities so the card feels like a real "best next action" instead of a Companion ad:

- Pick a candidate pool of 4–5 suggestion types, each with eyebrow / message / cta / route:
  1. Grounding skill (`journey.skill.route`) — "A 2-minute reset can shift the day."
  2. Reflection / journal (`/journal`) — "Write one line about how today landed."
  3. Evening ritual (`/ritual/evening`) — shown after ~17:00 local time only.
  4. Check-in again (`/check-in`) — if today's check-in is missing.
  5. Companion read (`journey.companion.route`) — kept, but only one option among many.
- Deterministic daily rotation: hash `userId + YYYY-MM-DD` → index into the eligible pool so the same user sees the same suggestion all day but a different one tomorrow.
- Keep the existing higher-priority branches untouched: risk flag, session continuity, unfinished `co-` tool, and the tag-driven branches (overwhelm → grounding, low → companion, sleep → evening). Only the final "steady state" fallback changes.
- Light copy refresh on the tag-driven branches so none of them say "Companion" generically — e.g. low-tag message becomes "Heaviness has shown up a few times — a short read might help." with cta "Open a gentle read" (route stays the same).

No changes to `TodaysFocusCard.tsx`, no new props, no schema work.

## 2. Desktop layout — use the full screen

Issue visible in the second screenshot: on desktop the whole dashboard is pinned to a narrow left column (`max-w-xl mx-auto md:mx-0`), leaving ~60% of the viewport empty.

File: `src/pages/Dashboard.tsx`

Restructure the scroll container's children into a responsive two-column grid on `lg` and up, single column below:

```text
lg+ (≥1024px)                          mobile / md
┌─────────────────┬──────────────┐     ┌──────────────┐
│ Hero greeting   │ Today's      │     │ Hero         │
│ Focus lens      │  Focus       │     │ Today's Focus│
│ Check-in prompt │ Continue     │     │ Continue     │
│ Recent check-ins│ Session card │     │ ...stacked   │
│ Moments grid    │ Weekly recap │     │              │
│ Between-session │ Therapist    │     │              │
│ Daily quote     │  suggestion  │     │              │
│                 │ Evening chip │     │              │
│                 │ My therapist │     │              │
└─────────────────┴──────────────┘     └──────────────┘
container: max-w-6xl mx-auto, gap-8
```

Concrete changes:

- Replace the two existing `max-w-xl mx-auto md:mx-0` wrappers with a single `max-w-6xl mx-auto w-full px-5 md:px-8` container.
- Inside, use `lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8 lg:items-start`.
- Left column (primary flow): RiskFlagWarning, TherapistConnectionBanner, UpdateExperiencesPrompt, WelcomeCard, JourneyPill, HeroGreeting, FocusLensStrip / FocusSuggestionsCard, CheckInPromptCard, NextSessionCard, RecentCheckinsCard, the "you've checked in N times" pill, MomentsGrid, "If you're in crisis" block, BetweenSessionGrid, daily-reflection card.
- Right column (sidebar, `lg:sticky lg:top-4 lg:self-start` so it stays visible while scrolling): SessionContinuityCard, TodaysFocusCard, WeeklyRecapCard, TherapistSuggestionCard, ContinueWhereYouLeftOffCard, EveningRitualStreakChip, MyTherapistCard.
- On mobile / md the grid collapses to a single column and the visual order matches today's stacking (Today's Focus and Continue cards stay near the top, before the hero, exactly as in the first phone screenshot).
- Header (`DashboardHeader`) stays full-width as it is today. Bottom mobile nav and modals untouched.

Tailwind-only change, no new components, no token changes.

## Out of scope

- JourneyPill visuals (already finalised in the previous turn).
- Onboarding/journey functionality, Companion content, routes.
- `useFirstDayChecklist`, `useSessionContinuity`, backend.
- i18n strings — copy lives in component for now, matching current code.
