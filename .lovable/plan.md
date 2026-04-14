

# Dashboard Improvements — All Four Enhancements

## What changes

### 1. Weekly mood sparkline + check-in count in the hero
Add a compact sparkline (last 7 days mood dots connected by a line) and a "X/7 check-ins this week" counter directly below the streak line in the hero section. Uses existing `checkIns` data — no new queries needed. Renders as a tiny inline SVG (120×28px) with the week's mood values.

### 2. Move therapist assignments above between-session support
Currently Layer 4 (bottom). Move `TherapistAssignmentsCard` into a new section between the daily motivation (Layer 2) and between-session support (Layer 3). Only renders when assignments exist. Add a subtle "Homework from your therapist" label.

### 3. Mood-responsive dashboard content
Use the latest check-in's `mood_int` and `stress_int` to adjust what's shown:
- **Low mood (≤4) or high stress (≥7)**: Show a calming CTA ("Try a 2-minute reset") in the hero instead of the generic next step, and visually emphasize the "Regulate emotions" tile.
- **Good mood (≥7, stress ≤3)**: Show a growth-oriented next step ("Explore a new skill" or "Write a reflection").
- Already partially implemented in `TodayFocusCard.tsx` logic — reuse that pattern inline.

### 4. Add the 7-day trend chart back
Insert the existing `TrendChart` component as a new section between assignments and between-session support. It's already built and imported — just not rendered. Wrap in a collapsible section (default expanded) to keep the page scannable.

## Technical details

**File modified:** `src/pages/Dashboard.tsx`

### Sparkline component
Create `src/components/dashboard/MoodSparkline.tsx` — a small inline SVG component that takes the last 7 check-ins and draws connected dots. No external chart library needed for this size.

### Layout order (top to bottom)
1. Hero (greeting, streak, sparkline + count, focus prompt, mood-aware next step)
2. Daily motivation
3. Therapist assignments (if any — moved up)
4. 7-day trend chart (collapsible)
5. Between-session support tiles

### Mood-aware next step logic
Replace the current `getNextStep()` with mood-aware branching:
```
if (!todayCheckedIn) → check-in CTA
if (lastMood ≤ 4 || lastStress ≥ 7) → emergency calm / breathing
if (!hasUsedToolToday) → thought challenge
if (lastMood ≥ 7) → journal / explore skills
default → journal
```

### Files
- **New:** `src/components/dashboard/MoodSparkline.tsx`
- **Modified:** `src/pages/Dashboard.tsx` — reorder sections, add sparkline, mood-aware logic, trend chart

