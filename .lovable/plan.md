## 1. Stop the "Weekly reflection" prompt from appearing

In `src/pages/Tracks.tsx`:
- Remove the `checkWeeklyIntegration()` call from the mount effect (and delete the function and the related state `showWeeklyPrompt` / `handleWeeklyIntegration`).
- Remove the `if (showWeeklyPrompt && viewState === 'tracks-list')` early-return block that renders `<WeeklyIntegrationPrompt />`.
- Drop the now-unused `WeeklyIntegrationPrompt` import.

This keeps the underlying `weekly_integration` table and the standalone `WeeklyReflection` tool untouched — only the auto-popup on `/tracks` is removed. No localStorage flag is needed because the trigger is gone.

## 2. Classify each companion under a guided track

The 13 existing guided tracks (from the `tracks` table) are:
Anxiety Basics · Burnout & Mental Fatigue · Emotional Control in Conflict · Emotional Regulation · Focus, Discipline & Mental Clarity · Life Transitions & Uncertainty · Loneliness & Social Confidence · Low Mood & Depression · Overcoming Addiction · Overthinking & Rumination · Relationship Stress · Self-Worth & Confidence · Trauma & Grounding.

### Data change — `src/data/companions.ts`
- Add `track_slug: string` (one value, the best-fit track) to the `Companion` interface and the `c()` factory.
- Add a small `TRACK_META` map of `slug → { id, name }` (the 13 ids above) so we can link to the Tracks page without another DB call.
- Assign each of the ~22 companions to one track. Mapping:
  - `co-stress-soft-landing` → burnout
  - `co-burnout-permission` → burnout
  - `co-numb` → depression
  - `co-anger-where` → emotional-regulation
  - `co-friendship-fade` → loneliness
  - `co-breakup-not-okay` → relationships
  - `co-partner-uncertain` → relationships
  - `co-family-conflict` → conflict
  - `co-caring` → burnout
  - `co-grief-waves` → life-transitions
  - `co-pregnancy-loss` → life-transitions
  - `co-diagnosis` → life-transitions
  - `co-who-am-i-now` → self-worth
  - `co-meaning` → depression
  - `co-work-burnout` → burnout
  - `co-money-tight` → anxiety
  - `co-old-stuff-coming-up` → trauma
  - `co-new-parent` → life-transitions
  - `co-parenting-hard-day` → relationships
  - `co-big-decision` → overthinking
  - `co-moving` → life-transitions
  - (anger one already covered)

### UI surfacing
- `src/pages/Companions.tsx`: on each card, replace the existing `n sections · duration` line with `Part of: {trackName}` as a small muted label so users see which guided track the companion belongs to.
- `src/pages/CompanionLesson.tsx`: at the bottom of the final section (next to "Mark as complete"), add a secondary link "Continue in the {trackName} track →" that navigates to `/tracks?track={trackId}`. No new routes; uses the existing Tracks page deep-link.

## Out of scope
- No DB migrations, no changes to the `weekly_integration` table.
- No changes to risk detection, AI digests, or therapist views.
- Companion content stays read-only as already implemented.
