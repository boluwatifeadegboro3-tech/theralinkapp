## Goal
Restore the familiar Theralink sage green (the "I'm Spiraling" button color — `#4a7c6a`) as the single brand accent across the app, and add subtle color to the History screen so nothing feels flat. Forest-green hero panels, cream-only surfaces, and any off-palette tints get pulled back.

## Color rules (single source)
- Brand accent everywhere: `--primary` (sage `#4a7c6a`) — same as the I'm Spiraling button.
- Page surface: cream `#f7f4ef` (unchanged).
- Cards: white with a soft sage-tinted border.
- Headers / eyebrows / section labels / icons / pill buttons / active nav: sage.
- No forest fills, no rust, no gold accents in normal UI. Forest stays only as deep text on hero cards if needed for contrast.
- Destructive / risk states stay rust — only place warm red appears.

## What changes

1. **Today's Focus card** (`YourPathTodayCard.tsx`)
   - Swap the deep forest background for a clean white card with a sage left accent bar + sage header text. Step rows: cream-tinted with sage check icons. Matches the rest of the dashboard instead of looking like a separate dark block.

2. **Dashboard section headers** (`SectionHeader.tsx`, hero greeting, "Between-sessions support", "Recent", "Thera AI")
   - Eyebrow labels in sage `#4a7c6a`, semibold uppercase tracking. Small sage dot/underline accent so headers read as headers, not body copy.

3. **History page** (`History.tsx`, `JournalCard`, `CheckinCard`, `HistoryInsightBanner`)
   - Date-bucket dividers: thin sage line + sage small-caps label.
   - Entry card: white, 1px sage-tinted border (`rgba(74,124,106,0.18)`), sage italic title eyebrow, mood word chip in sage-pale `#d8e2dc` with forest text.
   - Insight banner: keep sage gradient (already close), tighten contrast.

4. **Buttons / pills / nav**
   - Primary button + active bottom-nav icon: sage (already correct — verify no forest overrides remain).
   - Secondary pills: sage-pale background, sage text.
   - Remove any `bg-forest` / `text-forest` usages in regular UI (keep only inside Spiralling breathing moment which is intentionally immersive).

5. **Global sweep**
   - Replace stray `#1e3a2f` / `bg-forest` / `text-forest` in dashboard, focus card, notice card, recent activity, profile header, library headers with `text-primary` / `bg-primary` / `border-primary/20`.
   - Keep cream backgrounds; do not reintroduce white page backgrounds.

## Out of scope
- No layout, copy, or logic changes.
- Spiralling breathing moment keeps its forest gradient (immersive ritual screen).
- Emergency / risk banners keep rust.

## Verification
Playwright sweep of Dashboard, History, Library, Profile, Today's Focus expanded, Notice card, and bottom nav at 393×844 — confirm a single sage accent reads consistently and no forest-green panels remain outside the breathing moment.