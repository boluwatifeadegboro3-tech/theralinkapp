# Three targeted fixes

## 1. Today's Focus — steps must route to what the sub-line promises

The "Right now" card in your screenshot says **"Opens a breathing Moment"** but routes to `/moments/ground`, which is the 5-4-3-2-1 grounding screen, not breathing. The problem is in two places:

- `src/components/dashboard/YourPathTodayCard.tsx` — `TOOL_SUBLINE` maps `ground` → "Opens a breathing Moment". That label is wrong; `/moments/ground` is sensory grounding.
- `supabase/functions/generate-todays-focus/index.ts` — model returns a `tool` value and a route that don't have to agree, so a breathing instruction can land on the grounding screen.

### Fix

1. Make `tool` the single source of truth and lock each tool to one canonical route + one accurate sub-line:
   - `moment` → `/moments` (the Moments hub) — "Opens Moments"
   - `ground` → `/moments/ground` — "Opens 5-4-3-2-1 grounding"
   - **new** `breathe` → `/moments/overwhelmed` (existing breathing moment) — "Opens a breathing Moment"
   - `journal` → `/journal/new` — "Opens your journal"
   - `reflect` → `/reflect` — "Opens Reflection Mode"
   - `ritual` → `/ritual/evening` — "Opens tonight's ritual"
   - `thera_ai` → `/thera-ai` — "Opens Thera AI"
   - `none` → no nav (acknowledge only)
2. In `YourPathTodayCard.tsx`, ignore the model's `route` field and always navigate to the canonical route for `step.tool`. This guarantees the sub-line and destination match.
3. Update the edge function prompt to list the new tool set (including `breathe`) and require the instruction to match the chosen tool (breath instructions → `breathe`; senses/grounding → `ground`; body scan → `ground`; writing → `journal`; etc.). Strip the `route` field from the persisted JSON so the client can't be misled.
4. Add a tiny client-side validator: if a step's instruction text mentions "breath", "inhale", or "exhale" but `tool !== 'breathe'`, coerce it to `breathe`. Same guard for "journal/write" → `journal`, "reflect" → `reflect`, "ritual/wind down/tonight" with sleep cues → `ritual`. Cheap defense against future drift.

## 2. Mood & stress — full audit so the dashboard card stops showing stale/wrong values

You said the dashboard mood card shows a wrong/stale number and you want every aggregation audited. We will sweep, not just patch.

### Dashboard card (visible bug)
- `useDashboardData` returns `checkIns` ordered most-recent-first, but several places (`HeroGreeting`, `MoodQuickCard`) assume index 0 is *today's* check in even when the latest entry is from days ago. Result: yesterday's mood is shown as if it were today's.
- Fix: derive `latestCheckIn`, `todayCheckIn`, and `lastCheckIn` explicitly inside `useDashboardData` using local-day comparison, and have `MoodQuickCard` / `HeroGreeting` show:
  - the today value if it exists, otherwise
  - "Last logged <relative time>: mood X · stress Y" (never silently present an old number as today's).

### Aggregation audit (sweep)
Audit and correct every place mood/stress is computed:

- `src/lib/patternAnalysis.ts` — averages, stress-mood correlation, weekday vs weekend, stress triggers. Verify it filters out null `mood_int` / `stress_int` (now nullable since the recent migration that dropped NOT NULL) and skips empty samples instead of dividing by zero.
- `src/components/dashboard/TrendChart.tsx` — recent-trend slice uses `slice(0, 4)` against a most-recent-first array; verify direction of "improving / declining" matches.
- `src/components/dashboard/MoodGoalTracker.tsx` — 14-day average needs the same null-safe filter.
- `src/hooks/useProgressReport.ts`, `src/hooks/useWeeklyRecap.ts`, `generate-weekly-recap` edge function — confirm 7-day windows use local timezone boundaries, not UTC `slice` tricks.
- `src/hooks/useDay14Recheck.ts`, deterioration alert (`src/components/therapist/DeteriorationAlert.tsx`) — confirm "mood dropped 2+ over 7 days" uses the correct earliest/latest pair after null filtering.
- Therapist client view (`TherapistClient.tsx`, `RecentActivityFeed.tsx`) — show same numbers the client sees; align rounding (one decimal everywhere).

Add `src/lib/__tests__/moodStress.test.ts` covering: null entries excluded, today vs last-logged distinction, weekday/weekend split, 7-day trend boundary.

## 3. History / Recent entries — quiet journal list

Rebuild the entry list on `src/pages/History.tsx` (and the shared `JournalCard` / `CheckinCard` components) per your spec. Nothing else on the page changes.

### Section frame
- 24px space above the section label and 24px below it.
- Section label "RECENT" — 10px, small caps, letter-spacing 2px, color `#9e9889`, weight 400.
- Show **max 3 entries**. If more exist, a soft text link "View all" sits below the list (no button, no chevron) — small, ink-muted, underlined on hover only.

### Each entry card
- Plain cream background `#f4f1ea`, 1px border `#efeae0`, no shadow, 14px radius.
- 16px top/bottom padding, 16px horizontal padding.
- 12px gap between cards.
- Full-width on every breakpoint (no two-column on desktop in this list).
- Contents only:
  - Title — Cormorant Garamond italic, 14px, color `#2d4a3e` (forest green), single line, truncated with ellipsis.
  - Preview — one line of body text, 12px, color `#5a5648` (ink-soft), truncated.
  - Date/time — top-right of the card, 10px, color `#9e9889`.
- Remove: the entry-type icon, the streak/flame chip inside the card, the "Free write" pill, the journal/check-in avatar dots, all box shadows, the hover scale.

### Empty state
- No illustration, no boxed empty card. One line, centred, Cormorant Garamond italic, 14px, color `#9e9889`:
  > "Nothing here yet. Your first check in is just a tap away."

### Untouched
Tabs (Journal / Check-ins), period filters, "Start a streak" banner, page header, "+ New entry" button — all stay exactly as they are.

---

## Technical notes

- Files touched:
  - `src/components/dashboard/YourPathTodayCard.tsx` (canonical tool→route map, validator)
  - `supabase/functions/generate-todays-focus/index.ts` (new `breathe` tool, prompt, drop `route` from output)
  - `src/hooks/useTodaysDailyFocus.ts` (type addition for `breathe`)
  - `src/hooks/useDashboardData.ts` (`todayCheckIn`, `latestCheckIn` helpers, null-safe)
  - `src/components/dashboard/MoodQuickCard.tsx`, `HeroGreeting.tsx` (use new helpers, label staleness)
  - `src/lib/patternAnalysis.ts`, `TrendChart.tsx`, `MoodGoalTracker.tsx`, `useProgressReport.ts`, `useWeeklyRecap.ts`, `DeteriorationAlert.tsx`, `RecentActivityFeed.tsx` (null filtering, timezone, rounding)
  - `src/lib/__tests__/moodStress.test.ts` (new)
  - `src/pages/History.tsx`, `src/components/history/JournalCard.tsx`, `src/components/history/CheckinCard.tsx` (redesign per spec)
- No DB migrations needed. No changes to other dashboard sections.
