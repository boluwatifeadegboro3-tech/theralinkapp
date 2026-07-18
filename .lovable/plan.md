## Per-dimension trend charts (final item)

Add real time-series charts so users can see how each wellbeing dimension has moved over 7d / 30d / 90d, not just the current status score.

### What ships

1. **New `DimensionTrendChart` component** (`src/components/wellbeing/DimensionTrendChart.tsx`)
   - Recharts area+line chart, single dimension, ~80px tall inline / ~240px tall on dedicated view.
   - Range toggle: 7d / 30d / 90d (segmented control, defaults to 30d).
   - Y axis 0–100 for status-score dimensions; empty state when signal_count is 0.

2. **New `useDimensionHistory(dimension, days)` hook** (`src/hooks/useDimensionHistory.ts`)
   - Pulls the underlying signal per dimension from tables already in use by the analyzer:
     - `mood`, `stress`, `sleep`, `anxiety`, `energy`, `burnout` → `check_ins` (existing columns, normalised to 0–100 the same way the analyzer does, so the chart matches the card).
     - `reflection_consistency` → daily count from `reflections`.
     - `coping_usage` → daily count from `user_tool_entries`.
     - `focus_completion` (if surfaced) → daily completion rate from `focus_recommendations`.
   - Buckets into daily points, forward-fills gaps as null (chart renders a dotted gap, not a fake zero).
   - No new tables, no new edge functions — reads existing rows only.

3. **Inline sparkline on `DimensionCard`**
   - Replace the current static `Progress` bar with a 30-day mini sparkline for dimensions that have a time series. Keeps the numeric score + direction chip above it.
   - Dimensions without a mapped signal source keep the current Progress bar (unchanged).

4. **Dedicated dimension detail route** `/wellbeing/:dimension`
   - Full-size `DimensionTrendChart` with 7/30/90 toggle at the top.
   - Below the chart: the milestone list already rendered by `/timeline?dimension=X`, inlined so it's one screen.
   - "View history" button on `DimensionCard` routes here instead of `/timeline`.

### Out of scope (unchanged)

- No new DB tables, migrations, edge functions, or cron jobs.
- No changes to how dimensions or milestones are computed — this is a read-only visualisation layer over data that already exists.
- Timeline page is untouched; the new route reuses its milestone query.

### Files

- Create: `src/components/wellbeing/DimensionTrendChart.tsx`, `src/hooks/useDimensionHistory.ts`, `src/pages/WellbeingDimensionDetail.tsx`
- Edit: `src/components/wellbeing/DimensionCard.tsx` (sparkline + new route), `src/App.tsx` (register `/wellbeing/:dimension`)
