# Dashboard clean-up, quick check-in and a rebuilt Progress page

## 1. "TheraLink is private to you"

A quiet, consistent privacy line (lock icon, small muted text) placed where people actually share something:

- Dashboard: one line under the greeting.
- Check-in and quick check-in: under the input.
- Journal editor and Thera chat: above the composer.
- Landing page: alongside the sign-up call to action.

Wording: "Private to you. Only shared with your therapist if you choose."

## 2. Your saved work

- No duplicates: items are de-duplicated by tool type plus the thing they point at, keeping the most recent one.
- The tick becomes a labelled "Done" button; the cross stays as-is (remove).
- The dashboard card is folded by default: a single summary row ("Your saved work - 4 items waiting") that expands on tap and remembers the last state.

## 3. Dashboard cards that shouldn't come back

- "We noticed" / "Suggestion" (intelligence insight): dismissing it OR tapping it hides that exact insight permanently, not for 24 hours. A new insight can still appear later.
- "Thera wants to ask you something": once tapped, it is marked consumed so it never returns for that question. It only reappears when Thera genuinely has a new thing to ask.

## 4. Recommended for you right now

Currently the mix skews to guided tracks. Fix by:

- Blending sources with a cap: at most one track, the rest drawn from therapeutic tools, moments, journal, check-in and off-app actions.
- Rotating so the same four items don't repeat day after day.
- Every card links to the exact destination (already validated against real routes).

## 5. Quick check-in

New compact card on the dashboard, sitting next to the existing full check-in (which stays unchanged):

- Row of mood faces (1-10 mapped to 5 faces).
- A row of "what's carrying you" chips (work, sleep, people, money, health, nothing specific) - no typing.
- Saves in one tap, writes to the same check-ins table so streaks, trends and Progress all count it.
- Full check-in stays available via a "More detail" link.

## 6. Progress rebuilt: one clear answer, then the timeline

Lead with the answer, then the story:

```text
+---------------------------------------------+
|  You're doing better than 3 weeks ago       |   <- big plain-English verdict
|  Mood up, stress steadier, 12 check-ins     |
+---------------------------------------------+
|  What changed          (3 short lines)      |
+---------------------------------------------+
|  Your timeline                              |
|   Aug  steadier weeks, 2 tough days         |
|   Jul  first check-ins, anxiety high        |
+---------------------------------------------+
|  Details (collapsed): wheel, movers, chart  |
+---------------------------------------------+
```

- Verdict is computed from recent vs earlier averages, with an honest "too early to tell" state when there isn't enough data.
- Timeline groups activity by month with a one-sentence summary each, plus notable moments (first check-in, longest steady stretch, hardest week, skills practised).
- The existing wheel, movers and charts move into a collapsed "Details" section rather than being deleted.

## 7. App refreshing by itself

- The service worker currently reloads the page when a new version activates. Change to a non-intrusive "New version available - Refresh" toast so nothing reloads under the user.
- The chunk-error auto-reload stays (it recovers a genuinely broken page) but is limited to a single attempt per session and suppressed while the user is mid-flow.

## 8. Returning to where you were

Scroll restoration only fires on browser back (POP), so tapping an in-app back button lands at the top. Fix by restoring the saved position for in-app back navigation too, and by rendering the dashboard's saved layout before data loads so the page doesn't jump as cards fill in.

## Technical notes

- Files: `SavedWorkCard.tsx`, `Saved.tsx`, `useSavedWork.ts`, `IntelligenceCard.tsx`, `TheraOpenerCard.tsx`, `AdaptiveRecommendationsCard.tsx`, `useAdaptiveRecommendations.ts`, `Growth.tsx` (+ new timeline component), new `QuickCheckInCard.tsx`, `useScrollRestoration.ts`, `main.tsx` service-worker block, plus a shared `PrivacyNote` component.
- Insight dismissal persists via the existing `insight_actions` / dismissal path rather than local 24h keys.
- No schema changes expected; quick check-in reuses the `check_ins` table columns already in use.
