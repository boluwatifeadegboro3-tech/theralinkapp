
## What I'm fixing

1. **404 on "5-4-3-2-1 grounding" (and other steps)** — the path steps link to `/skills`, `/skills` etc. but the actual route is `/skill-library`. Rewrite all `/skills` references in `src/lib/yourPathLibrary.ts` to `/skill-library`.

2. **Three different loading screens** — today the app shows three loaders:
   - Inline HTML splash in `index.html` (Theralink logo + pulsing dot) ✅ keep
   - `src/components/SplashScreen.tsx` (logo + 3 dots) used as Suspense fallback
   - `src/pages/Dashboard.tsx` inline "loading…" text
   
   Unify to a single Theralink loader:
   - Rewrite `SplashScreen.tsx` to match the inline splash exactly (logo + one pulsing sage dot, cream background).
   - Replace Dashboard's text loader with `<SplashScreen />`.

3. **Flashes of other features when moving around the app** — caused by `Suspense fallback={<PageLoader />}` rendering the full Theralink splash on every lazy route change. Replace the in-app `Suspense` fallback with a **neutral cream surface** (no logo, no spinner) so navigation cross-fades into the next page instead of flashing the splash. The initial-load splash (inline HTML) still shows the logo on first paint.

4. **"Your Path Today" logo** — replace the `Heart` icon in the `PathStage` header (and the carrying/check-in stages for consistency) with `TheralinkLogo size="sm"` inside the existing rounded tile.

5. **"I've noticed something" card** — body currently reads `"be_heard"` (raw tag key). In `useTheralinkNotices.ts`, humanize tag labels before interpolating: replace underscores with spaces and lowercase; e.g. `be_heard` → `being heard`. Apply to both the recurring-theme and theme-fading templates. Also tighten the card padding so the dismiss × doesn't crowd the body.

## Files touched

- `src/lib/yourPathLibrary.ts` — `/skills` → `/skill-library` everywhere in `STEP_POOL` and `GENERIC_POOL`.
- `src/components/SplashScreen.tsx` — single Theralink logo + one pulsing sage dot, cream bg.
- `src/App.tsx` — `PageLoader` becomes a neutral cream `<div>` (no logo).
- `src/pages/Dashboard.tsx` — swap the inline "loading…" div for `<SplashScreen />` (or the same neutral surface) so the gate matches the rest of the app.
- `src/components/dashboard/YourPathTodayCard.tsx` — replace `Heart` icon with `TheralinkLogo` in all three stage headers.
- `src/hooks/useTheralinkNotices.ts` — add a small `humanizeTag()` helper and use it in the two tag-based notice bodies; minor copy polish.
- `src/components/dashboard/TheralinkNoticeCard.tsx` — minor spacing tweak so the × doesn't overlap the body.

## Out of scope

- No backend/schema changes.
- No changes to the inline HTML splash in `index.html` (it stays as the single initial-load identity).
- No copy changes elsewhere in the app.
