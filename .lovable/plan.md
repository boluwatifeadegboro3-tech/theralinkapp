## Goal

Turn the first-day experience from a static checklist into a personalised, guided support journey that adapts to what the user selected in "What's been on your mind?" and Focus Areas — so a new user always knows the next best step.

## What changes

### 1. Welcome card (new, top of dashboard, first 24h only)
- One-line warm intro: "Welcome to Theralink. This is your private support space. Tell us what you're carrying and we'll guide you to the tools that can help right now."
- CTA → opens Focus Areas if not yet set, otherwise dismisses.
- Auto-hides after dismiss or after the first check-in.

### 2. Personalised Start Here (rebuild of `GettingStartedChecklist`)
Replace generic 5-item list with a focus-area-driven journey. The 5 steps stay structurally the same (check-in, companion, skill, journal, circle) but their **labels, descriptions, and destinations adapt** to the user's top focus area.

Example mappings:
- **Anxiety** → "Meet the Anxiety Companion" → `/companions/anxiety`; "Try a 2-minute grounding reset" → `/tools/grounding`; "Join the Anxiety Circle" → filtered `/circles?focus=anxiety`.
- **Grief** → "Meet the Grief Companion"; "Try a soothing breath skill"; "Join the Grief & Loss Circle".
- **Burnout / Overthinking / Relationships / Loneliness / Identity** → same pattern, each pulling the matching Companion id, a relevant skill, and a Circle filter.
- Fallback (no focus areas yet) → today's generic copy + a "Set your focus" item promoted to the top.

Header copy becomes "Your first Theralink journey" with a subtitle echoing the user's top 1-2 focus areas ("Built around anxiety and overthinking").

### 3. Companion clarity
- Subtitle added under "Companions" page title and on every Start Here / dashboard reference: *"Guided support for difficult thoughts and feelings."* (uses existing `PagePurpose` component on `/companions`, and a one-line tagline next to the word "Companion" in checklist + dashboard cards).

### 4. Completion screen for the first journey
- When all 5 personalised steps are done, the Start Here card transforms into a one-time celebration card: "You've completed your first Theralink journey." + one suggested next action picked by focus area (e.g. start a Guided Track, or open the most-relevant Companion they haven't read).
- Dismiss persists; doesn't re-appear.

### 5. "Continue where you left off" card (new)
- Appears on dashboard once the user has any prior activity. Shows up to 3 of:
  - Last Companion viewed (from `user_tool_entries` where `tool_id` starts with `companion`)
  - Last journal entry (latest `check_ins.reflection_text` / `free_text`)
  - Last skill started (latest non-companion `user_tool_entries`)
- Each row deep-links back to that item. Small progress bar showing % of Start Here completed sits at the top of the card.

### 6. Contextual "what next?" after key actions
Reuse the existing `NextStepFooter` component, but make it action-aware:
- After a **check-in** completes (`/check-in` success state) → "Would you like to explore this further?" → Meet a Companion · Journal about it · Try a calming skill (Companion + skill chosen by current mood + focus area).
- After a **journal entry** saves → "What would help most right now?" → Reflection · Grounding · Community.
- After a **skill** finishes → "Want to lock this in?" → Journal it · Try another skill · Talk to your Companion.
Each set is filtered by focus area so a user with "grief" sees grief-relevant suggestions, not generic ones.

### 7. Dashboard adapts to focus areas
Already partially in place via `FocusSuggestionsCard` + `sortByLens`. Tighten it so:
- `BetweenSessionGrid`, `MomentsGrid`, and the daily reflection quote all pass through `sortByLens` using the active lens (most are already wired; verify and add where missing).
- When no focus areas are set, the Welcome card (#1) is the only thing above the fold besides the check-in prompt.

## Out of scope
- Rewriting the onboarding step flow itself (Steps 1-8 already exist and ship the mood step).
- Translating new strings into the 15 i18n locales (English-only this pass).
- New backend tables — everything reads from `profiles.life_experiences`, `check_ins`, and `user_tool_entries` that already exist.

## Technical notes

- New file `src/lib/focusJourney.ts`: maps each focus-area id/group → `{ companionId, companionLabel, skillRoute, skillLabel, circleFilter, circleLabel, journalPromptId }`. Single source of truth used by Start Here, NextStepFooter, and the completion screen.
- `GettingStartedChecklist.tsx`: replace static `items` with a builder that consumes `useFocusLens()` + `focusJourney.ts`. Add `completed === total` celebration state with one-time `localStorage` flag (`theralink_first_journey_celebrated`).
- New `src/components/dashboard/WelcomeCard.tsx`: shown if `profile.created_at < 24h` AND not dismissed; dismiss flag in `localStorage`.
- New `src/components/dashboard/ContinueWhereYouLeftOffCard.tsx`: new hook `useRecentActivity()` that pulls last companion / journal / skill in one parallel batch.
- `NextStepFooter.tsx`: extend with optional `context: 'post-checkin' | 'post-journal' | 'post-skill'` prop; render the action-specific copy + focus-area-filtered chips. Wire into the success states of `CheckIn.tsx`, `Journal.tsx`, and the skill/tool completion handler in `TherapeuticTools.tsx`.
- `Companions.tsx` `PagePurpose`: ensure subtitle reads "Guided support for difficult thoughts and feelings." Update the checklist label from "Meet a Companion" to the focus-specific one ("Meet the Anxiety Companion") via `focusJourney.ts`.
- Dashboard order on first load with no activity: Welcome card → Start Here → Check-in prompt. Once any activity exists: Continue where you left off → Start Here (until complete) → rest of dashboard.

## Files touched
- New: `src/lib/focusJourney.ts`, `src/components/dashboard/WelcomeCard.tsx`, `src/components/dashboard/ContinueWhereYouLeftOffCard.tsx`, `src/hooks/useRecentActivity.ts`.
- Edited: `GettingStartedChecklist.tsx`, `useFirstDayChecklist.ts`, `NextStepFooter.tsx`, `Dashboard.tsx`, `CheckIn.tsx`, `Journal.tsx`, `TherapeuticTools.tsx`, `Companions.tsx`.
- No DB migrations, no edge function changes.
