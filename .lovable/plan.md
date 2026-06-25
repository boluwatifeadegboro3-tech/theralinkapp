# Unify the dashboard's top section into one progressive support card

## The problem
Right now a new user sees four cards competing for attention before they've done anything: Welcome to Theralink, Today's Focus, First Journey, and the morning greeting. Welcome and Today's Focus are really two phases of the same conversation ("tell us what you're carrying" → "here's what to do about it"), so they should be one card that evolves with the user.

## What changes

### 1. One dynamic card replacing three
Replace `FirstJourneyCard`, `DailyFocusCard`, and `UpdateExperiencesPrompt` at the top of the dashboard with a single component — `YourPathTodayCard` — that has three sequential states. Only one card ever shows at the top.

**State A — "What are you carrying?" (new user, nothing logged yet)**
- Header: "Welcome to Theralink"
- Prompt: "Let's start with what's on your mind today."
- A grid of selectable chips drawn from the existing Life Experience Taxonomy (anxiety, stress, burnout, relationship, grief, work, family, sleep, loneliness, something else…). Multi-select, with a free-text "Something else" input for a custom focus area.
- Primary CTA: Continue → saves selections into the user's life-context (same store the current `UpdateExperiencesPrompt` writes to) and advances the card to State B.

**State B — Short emotional check-in (mood + one tag)**
- Header: "How are you feeling right now?"
- Inline mini check-in: 1–10 mood slider + 1–2 quick feeling tags + optional one-line note (capped per existing 200-char rule).
- Submit writes a real `check_ins` row using the existing check-in pipeline, then advances to State C. A "Do a full check-in instead" link routes to `/check-in` and still counts.

**State C — Your Path Today (the personalised plan)**
- Header: "Your Path Today" (rename — drop "Today's Focus"). Configurable copy variants: "Your Support Plan", "Your Path Today", "Your Next Steps". We'll ship with "Your Path Today".
- Subtitle names the theme derived from what they shared (e.g. "Finding steadiness", "Softening overwhelm", "Coming back to yourself") using the same tag → theme mapping `useTodaysFocus` already has, extended to cover the new chip taxonomy and custom entries.
- Three time-of-day steps, each a tappable row that deep-links to the existing surface:
  - Morning — 2-minute grounding → `/skills` or relevant grounding moment
  - Midday — Reflection → `/journal` with a contextual prompt
  - Evening — Wind down → `/ritual/evening`
- Each row shows a check when completed today (reads from `user_tool_entries`, `journal_entries`, evening ritual streak).
- Small footer link: "Update what you're carrying" reopens State A as an edit sheet so the plan can be regenerated any time.

### 2. Rules for when the card appears
- Always exactly one card at the top of the dashboard.
- State is derived, not stored as a separate flag:
  - No life-context yet → State A
  - Life-context exists but no check-in today → State B
  - Both exist → State C
- Once State C is reached and all three steps are complete, the card collapses to a slim "You're set for today — revisit your path" summary. Tomorrow it re-opens at State B (mood changes daily; carrying does not).
- The card is dismissible only from State C (same pattern as the current FirstJourneyCard dismiss).

### 3. Dashboard cleanup
In `src/pages/Dashboard.tsx`:
- Remove the `FirstJourneyAndPersonalize` wrapper, the standalone `FirstJourneyCard`, `DailyFocusCard`, and `UpdateExperiencesPrompt` from the top stack.
- New top-of-dashboard order:
  1. Risk flag / next session pill / therapist connection banner (unchanged)
  2. **`YourPathTodayCard`** (the new unified card)
  3. `HeroGreeting` (morning greeting)
  4. `MoodQuickCard` + `FocusAreasMiniCard` row — only show after State A is done, so a brand-new user sees just the unified card and the greeting
  5. Everything below (Right now, Between sessions, daily reflection) stays as-is
- `MyTherapistCard` stays where it is.

### 4. Fix the AI chat box hang (carry-over from earlier request)
The send box currently hangs because `useSupportChat` keeps `isSending` true when the edge function streams. Add a finally-block reset and a 30s client-side timeout so the input always re-enables. (Same scope as previously discussed; included here so the home-screen redesign and the chat fix ship together.)

## Technical notes

- New file: `src/components/dashboard/YourPathTodayCard.tsx` — single component with a `state: 'carrying' | 'checkin' | 'path'` derived from existing hooks (`useFocusAreas`, `useDashboardData`, `useFirstDayChecklist` can be retired for this surface).
- New hook: `src/hooks/useYourPathToday.ts` — wraps the derivation, plan generation, and completion tracking. Reuses `resolveFocusJourney` and the tag → theme map already in `useTodaysFocus`.
- Custom focus area: stored in `profiles.custom_life_context` (text) alongside the existing experience tags. If the column doesn't exist, a migration adds it; grants follow the project's standard public-schema rules.
- Copy lives in `src/lib/yourPathLibrary.ts` (themes, step descriptions, custom-tag fallback copy) so it's editable without touching the component.
- `FirstJourneyCard`, `DailyFocusCard`, and `useFirstDayChecklist` stay in the repo but are no longer mounted; they can be deleted in a follow-up once we're sure nothing else imports them.
- AI chat fix: `src/hooks/useSupportChat.ts` — wrap the send call in try/finally, add `AbortController` with 30s timeout, surface a toast on timeout.

## Out of scope for this pass
- Peer Circles RLS (already shipped in the last migration — will verify separately if still broken).
- Demo client synthetic activity timelines.
- Any therapist-side dashboard changes.
