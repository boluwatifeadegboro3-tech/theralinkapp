
# Focus Areas as a persistent app-wide lens

Today the app saves what a user picks in Focus Areas, then carries on showing the same generic surfaces. This plan turns that selection into a **lens** the whole app reads from — dashboard, Companions, Journal, Skills, Circles, AI chat, check-ins, notifications. Users always stay in control: nothing changes silently.

## Behaviour at a glance

```text
                ┌──────────────────────────────┐
                │   Focus Areas (source of     │
                │   truth — flat ids + custom) │
                └──────────────┬───────────────┘
                               │ useFocusLens()
       ┌───────────────┬───────┴──────┬─────────────────┐
       ▼               ▼              ▼                 ▼
   Dashboard       Companions      Journal /         AI chat /
   (reorder,       (filter +       Skills /          Check-in /
   pin Focus       sort by         Circles           Notifications
   card)           match)          (filter)          (primed context)
```

## 1. Single source of truth

Keep `useFocusAreas` as the read hook. Add a thin `useFocusLens()` wrapper that returns:
- `activeIds: string[]` (taxonomy item ids)
- `activeGroups: string[]` (derived parent groups, for broader filters)
- `customEntries: string[]`
- `isLensActive: boolean`
- `hasAny: boolean`

No new table — reads `profiles.life_experiences` / `custom_focus_areas` we already write.

## 2. Smart suggestions (never silent)

New component `FocusSuggestionsCard` shown on the dashboard **only when `hasAny === false`**. It calls a new edge function `suggest-focus-areas` that scores candidates from:
- `profiles.onboarding_goals`
- last 14 days of `mood_checkins.feeling_tags` + low-mood patterns
- last 10 `journal_entries` keywords (server-side keyword match against taxonomy synonyms — no LLM needed for v1)
- recent `ai_chat_messages` topic tags if present

Returns top 3–5 taxonomy ids with a one-line "why we suggested this" each. User sees:

```text
We noticed a few things you might be carrying.
Tap any that fit. You can edit or clear these anytime.

[ Overthinking everything ]  why: came up in 4 recent check-ins
[ Feeling stuck ]            why: from your onboarding answers
[ Lonely ]                   why: mentioned in last 3 journals

[ Confirm selected ]   [ None of these ]   [ Pick my own ]
```

- **Confirm selected** → writes only the picked chips to `profiles.life_experiences` and timestamps `focus_areas_updated_at`.
- **None of these** → dismisses card for 7 days (localStorage key `focus_suggest_dismissed_until`).
- **Pick my own** → opens existing Focus Areas sheet.

No suggestion ever writes without an explicit tap.

## 3. Persistent lens UI

The "Switching" answer was **Edit via Focus Areas only**, so we do NOT add a header chip. Instead:

- Dashboard gains a small **"You're focused on"** strip directly under `HeroGreeting`: up to 3 chips (truncate with "+N more"), with a single inline `Edit` link → `/focus-areas`. This is the only always-visible lens indicator. Hidden when `hasAny === false`.
- `TodayFocusCard` is re-prioritised: if a focus item maps to an active reset/companion/journal prompt, the card opens that. Falls back to existing logic.
- `BetweenSessionGrid`, `MomentsGrid`, and `RecentCheckinsCard` order is unchanged structurally, but their internal item lists are sorted so matches to `activeIds`/`activeGroups` come first.

## 4. Filtered content surfaces

Add an optional `lens` query param + a toggle (`Focused | All`) at the top of each list page. Defaults to **Focused** when `hasAny`. Toggle state is per-page in URL — no storage.

- **Companions** (`/companions`) — sort by lens match score (count of overlapping taxonomy ids/groups), tie-break on existing order. Matches get a soft `Matched` badge.
- **Skills** (`/skill-library`) — same logic against existing skill tags.
- **Journal** (`/journal`) — the contextual-prompt picker (per the Contextual Journal Prompts memory) gets a new dimension: filter prompts whose `tags` intersect `activeIds`/`activeGroups` before the existing time-of-day/mood filter.
- **Peer Circles** (`/circles`) — surface circles whose `topics` intersect the lens at the top under "Matches what you're carrying"; rest below.
- **Therapeutic Tools** (`/therapeutic-tools`) — pin matched tools.

Every page shows the toggle so the user can break out of the lens without going to Focus Areas.

## 5. Primed AI + Check-in context

- **AI chat** (Thera): when starting a new conversation, the system prompt receives an extra block: `User is currently focused on: <comma list of human labels>`. No history is shared — only the active lens. Existing 3-free-msgs/day rule and model selection unchanged.
- **Daily check-in**: the post-mood reflection step pre-selects the lens chips as suggested feeling tags (still editable, still optional).
- **Push reminders** (`send-checkin-reminder`, `send-wellness-nudge`): copy is templated with the top lens item label when present, otherwise current generic copy.

## 6. Re-confirm gently

If `focus_areas_updated_at` is older than 21 days, `UpdateExperiencesPrompt` (already exists) keeps doing its job. Add one line: "Your focus shapes what you see here." No behaviour change beyond copy.

## Tone

- "Focused on" / "Matched" / "Suggested". Never "filtered" or "personalised for you".
- Suggestions always show the *why*. Always have **None of these** and **Pick my own** as equal-weight options.
- Toggle on every filtered list — the lens is never a trap.

## Out of scope

- No new taxonomy items, no schema migration.
- No LLM-based suggestion engine in v1 (keyword + tag overlap is enough; we can swap later).
- Therapist-side surfacing already covered by the existing pre-session digest.
- No persistent header chip and no per-session "what do you want to focus on today?" — both explicitly declined.

## Files touched

New
- `src/hooks/useFocusLens.ts`
- `src/lib/focusLens.ts` — id→group derivation, scoring helper `scoreByLens(itemTags, lens)`
- `src/components/dashboard/FocusLensStrip.tsx`
- `src/components/dashboard/FocusSuggestionsCard.tsx`
- `src/components/common/LensToggle.tsx` (Focused | All)
- `supabase/functions/suggest-focus-areas/index.ts` (no LLM; reads check-ins/journals/goals, keyword-matches taxonomy)

Edited
- `src/pages/Dashboard.tsx` — render `FocusLensStrip` (when `hasAny`) or `FocusSuggestionsCard` (when not)
- `src/components/dashboard/TodayFocusCard.tsx` — lens-aware route selection
- `src/components/dashboard/MomentsGrid.tsx`, `BetweenSessionGrid.tsx` — sort by lens score
- `src/pages/Companions.tsx`, `src/pages/SkillLibrary.tsx`, `src/pages/TherapeuticTools.tsx` — add `LensToggle` + sort
- `src/pages/Journal.tsx` + `src/lib/checkin/adaptivePrompts.ts` — intersect prompts with lens before existing filters
- `supabase/functions/spiral-support/index.ts` and Thera AI chat function — append lens block to system prompt
- `supabase/functions/send-checkin-reminder/index.ts`, `send-wellness-nudge/index.ts` — templated copy with top lens item
- `src/components/profile/UpdateExperiencesPrompt.tsx` — one-line copy tweak

No DB migration. No new env vars.
