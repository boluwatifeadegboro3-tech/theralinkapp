# Redesign: Today's Plan card

Rebuild `TodaysPlanCard` so it instantly answers: **Why this plan? · What's next? · How far along am I?** No backend or AI prompt changes — purely a presentational upgrade to the existing `useDailyPlan` data.

## What changes

**1. Always-visible steps (no collapse-by-default)**
- Remove the chevron expand/collapse. Steps render inline under the focus line on first paint.
- Keep the card visually compact via tight row spacing (no extra "why" subtext per step unless step is next-up).

**2. Header hierarchy**
- Top row: `TODAY'S FOCUS` eyebrow + small refresh icon (kept).
- Replace verbose theme paragraph with a single-line focus statement (truncate at 2 lines max) framed as *"Today's priority: {theme}"*.
- Remove the `· 0/4` from the eyebrow (moves into progress bar below).

**3. Progress bar**
- Thin 4px Forest-green bar under the focus line, animated width = `completed / total`.
- Right-aligned count `0/4` in small muted text beside it.

**4. Step rows — clearer hierarchy**
- Circle checkbox (existing) → title → small chevron `›` on the right for "go" affordance.
- The **next undone step** gets a subtle Forest-tinted background pill + bold weight + its `why` line shown beneath, signalling "do this next."
- Other undone steps: plain row, title only.
- Done steps: muted, strikethrough, no chevron.
- Tapping anywhere on the row navigates; the checkbox is a separate hit target.

**5. Completion celebration**
- When all steps done: replace step list with a centered Forest-green checkmark badge + "Plan complete for today" + "You showed up. That's the work." line.
- Keep refresh button accessible to start a new plan if desired.

**6. Visual polish**
- Bump card padding to 20px, radius stays 20.
- Replace the sparkle icon background with a small Forest-tinted 28px rounded square holding the sparkle (gives the card an anchor).
- Card stays cream (`#f0ede6`), border unchanged — preserves the dashboard's calm aesthetic.

## Files

- **Edit only**: `src/components/dashboard/TodaysPlanCard.tsx` (single-file refactor)
- No changes to `useDailyPlan`, edge functions, or Dashboard.tsx.

## Out of scope

- AI prompt personalization quality (steps come from `generate-daily-plan` already and include `kind`/`why`/`route`).
- Mobile/desktop layout shell — card sits where it already sits.
- New routes or data fields.

## Acceptance

- Steps visible without tapping.
- Progress bar reflects completion in real time.
- Next undone step is visually distinct.
- Completion state shows celebration message.
- No regressions to refresh limit, auto-tick, or route remapping.
