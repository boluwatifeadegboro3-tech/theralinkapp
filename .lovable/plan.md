## Goal

The dashboard should answer one question above the fold: **"What is the most helpful thing for me to do right now?"** Today it shows three competing cards (Today's Focus, Pick up where you left off, Evening ritual chip) plus several supporting cards, so nothing wins. Collapse the primary action into a single, personalized card. Push everything else below as secondary content.

## The Best Next Step card

A single card pinned at the top of the dashboard (replacing the current `TodaysFocusCard` + `ContinueWhereYouLeftOffCard` + `SessionContinuityCard` + `EveningRitualStreakChip` cluster) with one clear CTA. Its content is chosen by a priority cascade.

### Priority cascade (first match wins)

1. **Risk signal active** — keep existing `RiskFlagWarning` as-is; suppress the Best Next Step card so it does not compete.
2. **Session within 24h** — "Your session with {therapist} is tomorrow at {time}" → CTA "Prepare for your session" → `/sessions/prep` (use existing `useSessionContinuity` data).
3. **Onboarding incomplete** (`useFirstDayChecklist.completed < total` and not dismissed) — "Finish setting up your space" → CTA = the next undone checklist item (e.g. "Try a grounding skill") → that item's route.
4. **Unfinished Companion** (open `user_tool_entries` with `tool_id` starting `co-`) — "You started {Companion name}" → CTA "Continue where you left off" → `/companions/{toolId}`.
5. **Recent low / overwhelmed check-in** (last 48h, mood ≤ 4 or top tag in GROUNDING/LOW/SLEEP buckets) — tag-driven copy already in `useTodaysFocus` (grounding / gentle read / evening ritual).
6. **No check-in today** — "A 2-minute check-in is the gentlest place to start" → `/check-in`.
7. **No journal in 5+ days** — "It's been a while since you wrote something down" → `/journal?compose=1`.
8. **Evening (≥17:00) and ritual not done today** — "Evenings settle better with a short ritual" → `/ritual/evening`.
9. **Steady state** — daily-rotated suggestion from focus-area journey (skill / companion / journal), copy taken from `resolveFocusJourney(ids)`.

### Visual

- Single card, same calm cream/sage gradient as today's `TodaysFocusCard`, generous padding (`p-6 md:p-7`), no border weight competition with content below.
- Three lines only: small forest-green eyebrow ("Today" / "Up next" / "For you"), one short sentence in display serif, one CTA row with arrow.
- No secondary actions inside the card. No progress bar. No "Open your journal" sub-row. One target, one tap.

## Secondary content (below the card)

Everything currently above the fold besides Best Next Step moves below into a calmer "Continue exploring" rhythm:

- `JourneyPill` (small progress pill — stays as-is, already minimal).
- `HeroGreeting`, `FocusLensStrip`, `CheckInPromptCard`, `NextSessionCard`, `RecentCheckinsCard` — order unchanged but spacing tightened.
- `MomentsGrid`, `BetweenSessionGrid`, daily-reflection card, `MyTherapistCard` — unchanged.
- `WeeklyRecapCard` and `TherapistSuggestionCard` move into the sidebar on desktop, collapse below on mobile.
- **Removed from the primary surface:** standalone `TodaysFocusCard`, `ContinueWhereYouLeftOffCard`, `SessionContinuityCard`, and `EveningRitualStreakChip` (their content is now absorbed by Best Next Step or available deeper in their respective pages).

## Files

- **New** `src/hooks/useBestNextStep.ts` — runs the priority cascade above. Reuses `useDashboardData`, `useSessionContinuity`, `useFirstDayChecklist`, `useFocusAreas`, `resolveFocusJourney`, plus a small `user_tool_entries` query (lifted from current `useTodaysFocus`). Returns `{ step: { eyebrow, message, cta, to, source } | null, loading }`.
- **New** `src/components/dashboard/BestNextStepCard.tsx` — the single primary card.
- **Edit** `src/pages/Dashboard.tsx` — render `BestNextStepCard` at the top of the primary column; remove `TodaysFocusCard`, `ContinueWhereYouLeftOffCard`, `SessionContinuityCard`, `EveningRitualStreakChip` from both mobile and desktop sidebar blocks; move `WeeklyRecapCard` + `TherapistSuggestionCard` into the sidebar / below-the-fold mobile block.
- **Keep** `useTodaysFocus.ts` and `TodaysFocusCard.tsx` files on disk (no other callers in current view), but no longer rendered. Safe to delete in a follow-up.

## Out of scope

- No backend / RLS / schema changes.
- No edits to `JourneyPill`, `useFirstDayChecklist`, `useSessionContinuity`, `resolveFocusJourney`, or any Companion / journey content.
- No i18n string changes (copy stays English-only in this card, matching current `TodaysFocusCard`).
- No therapist-portal changes.
