## Goal

1. Make the therapist dashboard use the full PC screen width (it currently caps at ~768px, leaving huge empty space — visible in the attached screenshot).
2. Replace the illustrated mock cards in the landing hero with real Theralink product screenshots — therapist dashboard image on the therapist view, client dashboard/journal image on the client view.
3. Do **not** touch the landing header (sticky nav) or the Footer.

## Changes

### 1. Therapist dashboard width
- `src/components/therapist/dashboard/HomeView.tsx` line 227 — change the container from `max-w-3xl mx-auto md:mx-0` to a wide layout (`max-w-[1400px] mx-auto` with responsive padding) so the dashboard fills the screen on PC.
- Promote the stat cards from a 2-column grid to 4 columns on `lg` so the wider canvas is actually used, and let `TODAY'S SESSIONS` / `QUICK NOTE` / `SESSION REQUESTS` sit in a 2-column layout on `lg`+ instead of stacking.
- No backend or data changes.

### 2. Landing hero — real product screenshots
- Convert the uploaded PDFs to optimized PNG/JPG assets and upload via `lovable-assets`:
  - `Dashboard Desktop.pdf` → therapist hero image
  - `JournalPage.pdf` (or `Dashboard Phone.pdf`) → client hero image
- Create asset pointer JSONs under `src/assets/` (no binaries copied into the repo).
- Rewrite `src/components/landing/editorial/HeroPreviewCards.tsx` so each audience renders the corresponding screenshot inside a soft framed card (rounded, subtle shadow, same fade-in animation), instead of the hand-built mock UI. Keep both the `floating` (desktop, right side) and `stacked` (mobile, below copy) variants, with proper `alt` text for SEO.
- `EditorialHero.tsx` is untouched aside from continuing to pass `audience` to `HeroPreviewCards`.

### 3. Out of scope (explicitly untouched)
- `src/pages/Landing.tsx` sticky nav.
- `src/components/Footer.tsx`.
- All copy, headlines, toggle, CTAs.

## Technical notes
- Asset workflow: `lovable-assets create --file /mnt/user-uploads/<file>.pdf --filename <name>.png` (after converting PDF→PNG with ImageMagick in `/tmp`). Import the resulting `.asset.json` and use `asset.url` as the `<img src>`.
- Image sizing: cap at ~720px wide for the floating desktop slot, ~340px for the mobile stacked slot; use `loading="lazy"` and `decoding="async"`.
- Therapist dashboard widening is pure Tailwind class changes in one file.
