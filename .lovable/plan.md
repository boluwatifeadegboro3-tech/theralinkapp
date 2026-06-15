## Scope

Three small UI changes, no schema changes.

### 1. Check-in history list (Check-ins tab on `/journal`)

Match the uploaded mockup. Edits live in `src/components/history/CheckinCard.tsx` + a new stats strip in `src/pages/History.tsx` (Check-ins tab only).

- **Stats strip** (replaces the current `HistoryInsightBanner` on the Check-ins tab): single forest-green card with three columns: total check-ins (filtered by period), average mood (1 decimal), current day streak.
- **Card layout**: left rail = circular emoji avatar + small `5/10` mood badge underneath. Right side = bold mood label (Overwhelmed / Frustrated / Calm / Hopeful / Steady / Neutral / Low — derived from `mood_int` band), then `9:44 am · Morning check-in` meta line, then 2-line clamp of `reflection_text`, then humanized feeling-tag pills.
- **Footer row**: `Stress` label + horizontal bar (color graded: green ≤3, amber 4–6, red ≥7) with `7/10` on the right. Hidden if `stress_int` is null.
- Section headers change from "Today / Yesterday / This week" to `TODAY · 15 JUN` style (uppercase eyebrow + date).
- Journal tab stays as-is.

### 2. Check-in detail modal (`EntryDetailDialog` when entry has no journal-only fields)

Redesign to match the second screenshot — only when opened from the Check-ins tab (pass an `isCheckin` prop from `History.tsx`).

- Big emoji + mood label as the title, `Monday, 15 June 2026 · 9:44 AM` as subtitle.
- Three stat tiles in a row: **Mood `5/10`**, **Stress `7/10`**, **Sleep `4 hrs`** (Sleep tile rendered only if `sleep_hours` exists on the row; otherwise the row falls back to two tiles).
- `WHAT'S GOING ON` section: humanized feeling-tag pills.
- `YOUR NOTE` section: bordered cream card with the reflection text, or muted "No note on this entry." placeholder.
- `Delete entry` ghost button at the bottom (existing confirm flow kept).
- Journal entries keep the current dialog.

### 3. Humanize "Top themes this week" (`src/pages/Growth.tsx`)

In the `themes` mapper at line ~180, run each label through `formatFeelingTag()` from `@/lib/checkin/tagLabels` so `make_sense` renders as "Make sense of it", `be_heard` as "Feel heard", etc. No other changes to that card.

### 4. Add a Journal tile to Between-session support (`BetweenSessionGrid`)

Insert a new tile between "Check-in history" and "Close the day":

```
id: 'journal'
icon: NotebookPen (lucide)
label: 'Journal'
description: 'Write whatever\'s on your mind'
to: '/journal/new'
```

The existing "Check-in history" tile stays (still routes to `/journal` which is the history page).

## Files

- Edit `src/pages/History.tsx` — new check-in stats strip, new section-header format, pass `isCheckin` to dialog.
- Edit `src/components/history/CheckinCard.tsx` — mood badge, mood-label mapping, stress bar.
- Edit `src/components/journal/EntryDetailDialog.tsx` — new check-in layout branch behind `isCheckin` prop.
- Edit `src/pages/Growth.tsx` — wrap theme labels with `formatFeelingTag`.
- Edit `src/components/dashboard/BetweenSessionGrid.tsx` — add Journal tile.

No DB migrations, no edge function changes, no new dependencies.