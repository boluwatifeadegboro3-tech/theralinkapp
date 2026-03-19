
## Progress Page — Full Accordion Layout

### What changes

`src/pages/Progress.tsx` only.

Wrap every section in a single `Accordion` (type="single", collapsible) from `@/components/ui/accordion`. Each section becomes an `AccordionItem` with a styled trigger (title + chevron) and the component as the content. Only one section open at a time — Radix Accordion `type="single"` enforces this natively.

**9 accordion sections:**
1. "Weekly Stats" — `DashboardInsightsRow`
2. "Your Week at a Glance" — `WeeklyProgressSummary`
3. "7-Day Trend" — `TrendChart`
4. "Focus Areas" — `FocusAreas`
5. "Daily Check-In" — `DailyCheckInCard`
6. "Wellness Goals" — `DailyWellnessGoals` + `MoodGoalTracker` grid
7. "Saved Favourites" — `FavoritesSection`
8. "Clinical Assessment" — `AssessmentCard`
9. "Tracks & Achievements" — `DashboardMainGrid`

All sections start **closed**. User taps a title → it opens, any previously open one closes automatically.

### Implementation detail

```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

// Replace the <main> space-y-6 contents with:
<Accordion type="single" collapsible className="space-y-2">
  <AccordionItem value="weekly-stats" className="border rounded-lg px-4">
    <AccordionTrigger className="text-sm font-semibold">Weekly Stats</AccordionTrigger>
    <AccordionContent>
      <DashboardInsightsRow ... />
    </AccordionContent>
  </AccordionItem>
  {/* ... repeat for all 9 sections */}
</Accordion>
```

The existing `showSkeletons` guards stay inside each `AccordionContent` so data loads correctly when a section is opened.

### Only 1 file changes
`src/pages/Progress.tsx`
