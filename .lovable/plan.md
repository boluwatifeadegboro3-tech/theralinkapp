## Goal

Restructure the client Dashboard (`src/pages/Dashboard.tsx`) to match the attached `DashboardFinal.pdf` design — a calmer, single-column-on-mobile / 3-column-on-desktop layout focused on greeting → quick mood + focus + recents → crisis → Right Now → Between-Session Support → daily reflection.

This is a presentation-only change. Data, hooks, routes, modals, and auth gating stay the same. Only layout/composition of existing components is changed; a few new presentational pieces are added.

## Final Dashboard structure (top → bottom)

1. **Journey pill** (existing `<JourneyPill />`, dismissable) — only when account < 1 day; otherwise `<TodaysPlanCard />` keeps replacing it (current rule retained).
2. **Greeting block** — date eyebrow (e.g. "Sunday · June 7"), large display "Good morning, {nickname}", subtitle copy ("However today lands, just being here counts."), "You've checked in N times this week" line, and a horizontal **week-strip** (M T W T F S S) with check marks for days that have a check-in. Built by extending `HeroGreeting` (or a thin new `GreetingBlock` if cleaner) using existing `checkIns`.
3. **Mid grid (1 col mobile → 2 col tablet → 3 col desktop)** containing 3 cards:
   - **Mood card** (dark forest surface): "Add another reflection?" → 5 mood emoji buttons (Low / Meh / Okay / Good / Great) → "Add a reflection →" CTA that routes to existing check-in flow. Maps to `mood_int` 2/4/6/8/10.
   - **Focus areas card**: pulls user focus areas from `useFocusAreas`; renders top 3 as soft pill chips. Empty → "Set your focus areas" link to `/focus-areas`.
   - **Recent check-ins card**: last 3 rows of `checkIns` with relative time ("Today · 10:03 AM" / "Yesterday · …"), mood emoji, and short label derived from `feeling_tags?.[0]` or reflection snippet.
4. **Crisis row**: keeps existing `<EmergencyRegulationButton variant="inline" />` with the "If you're in crisis" eyebrow, restyled as the cream "I'm Spiralling →" pill from the spec.
5. **"Right now" section** — uses existing `MomentsGrid` but wrapped in a new `SectionHeader` ("Right now" + "All" / "Show less" pill) and "It's okay to just tap." subtitle. Shows 6 by default with **Show all N states** toggle (`useState`).
6. **"Between-session support" section** — uses existing `BetweenSessionGrid` with the same `SectionHeader` pattern; 6 visible by default + **Show all N tools** toggle.
7. **Daily reflection** quote block (existing gradient card with `quote.text`).
8. **Secondary** below the fold (mobile): `WeeklyRecapCard`, `TherapistSuggestionCard`, `MyTherapistCard`. Desktop: stays in the sidebar `<aside>` (kept), with the new mid-grid filling the primary column above.

### Items removed from the dashboard render order
The following are dropped from the dashboard surface to match the leaner spec (components are NOT deleted — still used elsewhere):
- `FocusLensStrip`, `FocusSuggestionsCard` (replaced by the new Focus card in the mid grid)
- `CheckInPromptCard`, `NextSessionCard` (mood/CTA replaced by the mood card; next session info moves to sidebar inside `TherapistSuggestionCard` flow which already surfaces it)
- `RecentCheckinsCard` (replaced by the new in-grid recent check-ins card)
- The standalone "checked in N times this week" banner (now part of the greeting line)
- `UpdateExperiencesPrompt`, `WelcomeCard` stay but move under the banners stack above the greeting (unchanged behavior)

## New / changed files

- **edit** `src/pages/Dashboard.tsx` — recompose render tree as above. No new data fetching.
- **new** `src/components/dashboard/GreetingBlock.tsx` — date + display heading + subtitle + week strip. Reads `checkIns` + nickname via props.
- **new** `src/components/dashboard/MoodQuickCard.tsx` — dark forest mood selector card; on submit navigates to `/check-in?mood=<int>` (existing route) so logging stays in one place.
- **new** `src/components/dashboard/FocusAreasMiniCard.tsx` — uses existing `useFocusAreas`; shows top 3 chips, empty-state link.
- **new** `src/components/dashboard/RecentCheckinsMiniCard.tsx` — 3 most recent check-ins as compact rows.
- **new** `src/components/dashboard/SectionHeader.tsx` — reusable header with label + "All / Show less" pill toggle.
- **edit** `src/components/dashboard/MomentsGrid.tsx` — accept `limit` prop (default 6) and expose count so parent can render the "Show all N states" toggle. Keep current behavior when no prop passed.
- **edit** `src/components/dashboard/BetweenSessionGrid.tsx` — same: accept `limit` prop and expose total.
- **edit** `src/components/dashboard/index.ts` — export new components.

All new components use existing semantic Tailwind tokens (`bg-card`, `border-border`, `text-foreground`, primary forest green) — no raw hex except matching existing dashboard accent inline styles already in use.

## Out of scope

- Back-button navigation (already shipped this session).
- Data model / RLS / edge functions.
- Check-in flow itself, focus-areas page, moments pages — only the dashboard surface changes.
- Therapist dashboard.
- i18n: new strings ship in English; translations can follow.

## Acceptance

- Mobile: single column, order matches spec (greeting → mood → focus → recents → crisis → Right Now → Between-session → reflection).
- Desktop ≥ lg: greeting full width, mid grid is 3 columns, Right Now and Between-session full width, sidebar with `WeeklyRecapCard` + `TherapistSuggestionCard` preserved.
- "All" toggles expand/collapse Right Now and Between-session grids.
- Mood card emoji tap → routes to check-in pre-filled with that mood.
- No regressions to modals (`WelcomeBackModal`, `Week4ReflectionModal`, `AppTour`, `SpiralSessionModal`, `InstallPrompt`) or `MobileBottomNav`.
