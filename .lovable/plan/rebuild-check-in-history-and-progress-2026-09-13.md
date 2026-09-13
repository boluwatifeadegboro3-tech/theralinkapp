# Rebuild: check-in, history and progress

Three screens, one loop. Shorter to use, personal in what it says back, and connected so anything you write shows up in the other two.

Kept exactly as they are: the steps/actions after every check-in, the saving behaviour, and the adaptive questioning. Everything around them gets rebuilt.

## 1. Check-in

Two lanes stay, but the long one stops repeating itself.

**Quick lane (under 30 seconds)** — one screen: how you are, a couple of feeling words, optional line of text. Done. "Add more detail" carries every selection into the full check-in and updates the same entry, never a blank restart.

**Full lane** — a question queue instead of a fixed set of steps. A question only appears when it hasn't been answered today and when it's actually relevant:
- Sleep is skipped unless tiredness or low energy came up, or it hasn't been asked today.
- Body/tension only appears when tension is mentioned.
- Manageability, duration and connection questions are dropped for people already doing well.
- Nothing already answered in the quick card is asked again.

The opening question stays AI-led and shaped by focus area, recent trend and time of day.

**What we heard** stays: two or three sentences built from what the person actually said, then the actions. The actions, their completion flow, feedback and "what next" options are untouched.

## 2. History

One place for everything written in Theralink, rebuilt around reading rather than filtering:

- A single stream grouped by day, with entry type shown as a quiet label rather than five tabs at the top.
- Filters move into a single compact control (All · Check-ins · Journal · Reflections · Evening ritual).
- Every entry opens as a full-page read, showing the question asked and the answer given, plus what was suggested that day and what was tried.
- Search across everything written.
- Anything saved anywhere in the app lands here, with the "Saved to your history" confirmation.

## 3. Progress

Rebuilt to answer four questions in order, one screen, one point each:

1. **How have you been lately** — a plain sentence, then one quiet line for wellbeing over the period. The sentence is the headline, not the chart.
2. **What's changing** — this period compared with your own previous period. Never against other people, never a score.
3. **What you keep coming back to** — recurring feeling words and themes drawn from your own words, tools used and actions taken.
4. **What helps you** — actions and tools followed by a lift, in cautious wording, never a causal claim.

Ranges: 7 days · 30 days · 90 days · 1 year.

Removed: the wellbeing wheel, duplicated metric cards, locked/teaser tiles, nested collapsible sections and the stacked one-off cards that currently make the page feel packed. No streak scores, points or badges.

Language rules: no diagnosis, no severity, no prediction. Only "You've mentioned…", "It looks like…", "Something worth noticing…".

## Technical notes

- `src/pages/CheckInFlow.tsx`: replace the fixed step index with a question queue driven by prior answers and today's existing row; quick-card selections arrive as prefill and update that same `check_ins` row. Action generation, completion tracking, `personalize-checkin-next-steps` and the feedback/next-step block stay as they are.
- `generate-checkin-question` keeps its current contract.
- `src/pages/History.tsx`: single stream + segmented filter + text search over `reflection_text`, `one_sentence`, `opening_answer`, `title`; day grouping and paging retained. Entry detail routes to the existing full-page view.
- New `useProgressStory` hook doing period vs previous-period comparison and the "what helps" correlation, replacing the current mix of `useJourneyData`, `useActionPatterns`, `useProgressMetrics` and `useWellbeingAreas` on this screen.
- `Growth.tsx` reduced to the four sections. `WellbeingWheel`, `WinsCard`, `TrackProgressCard`, `RecoveryCard` and the wellbeing-areas block are retired from this page; `ThemesCard` folds into section 3, `MonthInReview` and `WeeklyFeedbackStrip` stay but move below the four sections.
- No schema changes needed; existing `check_ins`, `user_tool_entries` and reflection modes cover all of it.
