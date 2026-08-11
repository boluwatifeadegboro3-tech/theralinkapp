# Fixes, a real tour, and a rebuilt Progress page

## 1. "Practice with guidance" crash (confirmed cause)

`GuidedPracticeTimer` calls `useTranslation('tracks')` *inside* a `useEffect` body (line ~57), which breaks React's rules of hooks and throws as soon as the timer mounts. Move the hook to the top of the component with the other hooks.

## 2. Dismissals that come back

Three separate causes, fixed together:

- **Saved work**: only tool entries persist a "done/removed" state. Track items and journal drafts are recomputed on every load, so "Done"/cancel only hides them until refresh. Add a small durable dismissal store keyed by a stable item signature (kind + route + label), written when the user marks done or removes, and filtered out on load. Track items also clear when the underlying track is finished/paused.
- **"We noticed" / "Suggestion"**: dismissal saves the insight *id*, but regenerated profiles produce fresh ids for the same observation, so it reappears. Dismiss by a stable signature (insight type + subject) instead of raw id, and filter on that.
- **"Thera wants to ask you something"**: currently only remembered in `localStorage`, so it returns on another device or when storage clears; and a different memory fact produces a new opener the same day. Persist the consumed opener server-side against the memory fact, and stop re-asking about a fact already consumed.

General rule applied everywhere: anything on the dashboard that has been attended to (clicked through or dismissed) does not return unless there is genuinely new information behind it.

## 3. "Right now" section update

Refresh the Right Now grid: clearer wording, a broader set of states (anxious, overthinking, low, angry, can't sleep, numb, lonely, overwhelmed, panicky), better ordering by what the user actually logs, and every tile routing straight into the matching flow.

## 4. Guided tour

A proper, skippable, resumable walkthrough for both roles:

- **Clients**: home and today's focus, quick check-in, Right Now, tools, tracks, saved work, progress, Thera, therapist connection, privacy.
- **Therapists**: workspace, clients, sessions, invitations, messages, notes, discoverability/profile, billing.

Multi-step spotlight overlay with progress dots, "Back / Next / Skip", replay from Settings, shown once and remembered per role.

## 5. Wording

"How we speak to you" becomes "How Thera speaks to you" (settings section title and the tone card heading).

## 6. Rebuilt Progress page

New `/progress` built from the spec, calm and premium, mobile-first:

1. **Header** — "Your Progress" / "See how things have been changing over time." + range selector (7 days / 30 days / 3 months / All time, default 30).
2. **Your wellbeing** — trend vs the previous equal period (e.g. "↑ 18% compared with your previous 30 days"). No score, no diagnosis. Insufficient data shows "Keep checking in to see your progress."
3. **Mood trend** — responsive line chart, hover/tap a day for mood, stress, energy, sleep (when present) and that day's check-in note.
4. **Areas changing** — 3–4 cards (improving / stable / needs attention) sourced from stored wellbeing dimensions only; neutral empty state otherwise.
5. **Your wins** — check-ins, guided exercises, spiralling-tool use, journal entries, tracks completed, with "Small actions add up. Keep going."
6. **Guided track progress** — active tracks with progress bars, each opening its track.
7. **Patterns & insights** — only confidence-backed observations, clearly framed as observations, never advice or diagnosis.
8. **Therapist sharing** — only when connected: "You control what progress information you share", with Share progress / Manage sharing. Journal content never shared implicitly.
9. **Take a moment** — reflection prompt opening the existing journal.

Empty state: "Your progress story starts here." + "Check in now". No fake charts or placeholder numbers, ever.

## Technical notes

- New components under `src/components/progress/`: `ProgressOverview`, `MoodTrendChart`, `ProgressAreaCard`, `WinsCard`, `TrackProgressCard`, `InsightCard`, `TherapistSharingCard`, `ReflectionCard`, `EmptyProgressState`, plus a `ProgressRangeSelector`.
- All calculation lives in a separate `src/lib/progress/` module + a `useProgressData(range)` hook, so the algorithm can change without touching the UI. Loading, empty, error and populated states handled in each component.
- Data sources: `check_ins`, `reflections`, `user_tool_entries`, `spiral_sessions`, `user_track_progress` + `module_completions`, `wellbeing_dimensions`, `therapist_clients`.
- One migration for durable dismissals (saved work items, dashboard cards, Thera openers) with RLS scoped to the owner and the required grants.
- `src/pages/Progress.tsx` becomes the new page; `Growth.tsx` keeps the deeper analytics view it already has.
