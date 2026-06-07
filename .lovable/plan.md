## What I found

You uploaded three PDF mockups:
- **`JournalPage.pdf`** — new warm-cream Journal page (Cormorant Garamond title, serif italic previews, mood emoji + score, pill filter dropdown, search bar, "New entry" forest-green CTA).
- **`JourneyPill.pdf`** — the 5-step expandable pinned pill on the dashboard.
- **`theralink-therapist-dashboard.pdf` / `theralink-client-dashboard.pdf`** — full product mocks I'll use as visual reference for the landing hero cards.

### Why you can't see the changes

1. **JourneyPill** — the component already matches your PDF almost exactly (`src/components/dashboard/JourneyPill.tsx`), but it **auto-hides after 7 days of account age** and when `completed >= total` or when dismissed. Your account is older than 7 days, so it never renders — that's why it looks like "nothing changed."
2. **Journal page** (`src/pages/Journal.tsx`) — still uses the old generic shadcn layout (white card list, `Calendar`/`List` toggle, generic Select filters). The redesign in your PDF was never applied.

---

## Plan

### 1. Journal page redesign — match `JournalPage.pdf`
Rewrite `src/pages/Journal.tsx` to the warm cream layout:
- Background `#f4f1ea`, sticky cream header, back arrow + "Journal" title + two round icon buttons.
- Collapsible "What this is for" info strip (replaces the current `PagePurpose`).
- Big Cormorant Garamond "Your journal" title, "{n} entries recorded" subtitle, forest-green pill **New entry** button → `/journal/new`.
- White search input with magnifier icon (replaces current `Input`).
- Single **Filter** pill that opens a dropdown card with Period (7d/30d/90d/All) and Mood (All/Good/Okay/Hard) chip groups + Reset/Done.
- Entry cards: white, rounded 14, light border, date + `mood X/10` + `stress X/10` row, serif italic 2-line preview.
- Wire all state to the existing `check_ins` query so data + filtering still works.
- Drop the `Calendar` view toggle and the `View Reflections` shortcut (not in the mock); keep `MobileBottomNav`, `usePageMeta`, and the existing data fetch.

### 2. JourneyPill — make it visible again
In `src/components/dashboard/JourneyPill.tsx`:
- Remove the `accountAgeMs > WEEK_MS` early-return so the pill stays available until the user either completes all 5 steps or dismisses it.
- Keep the `dismissed` and `completed >= total` gates (those are the user's explicit signals).
- Leave styling untouched — it already matches the PDF.

### 3. Landing hero images — Theralink product mocks
Rewrite `src/components/landing/editorial/HeroPreviewCards.tsx` so each audience renders a realistic Theralink screen-style mock based on the dashboard PDFs (instead of the current generic mood-emoji / roster cards):

**Therapist hero** (mirrors `theralink-therapist-dashboard.pdf`):
- Soft sage→cream gradient greeting band: eyebrow "TODAY", "Good afternoon, Dr. Reeves", "2 sessions today · 1 alert".
- 2×2 stat tiles: Active Clients 5, Sessions Today 2, Check-ins 14, Avg Mood 5.0 (↓).
- One alert client row (Amara O. · "High stress flagged Tuesday") with avatar + mood/stress bars.

**Client hero** (mirrors `theralink-client-dashboard.pdf`):
- Cream card with check-day strip (M T W T F S S, today filled forest), Cormorant "How are you?" prompt.
- 5 mood emoji bubbles with middle one highlighted.
- Recent entry row: "Today, 8:14am · mood 6/10 · stress 4/10" + serif italic 2-line preview.
- Small "🔒 Saved privately — your therapist sees this before your next session." footer.

Both variants keep the same `floating` (desktop right column) and `stacked` (mobile under copy) wrappers, fade-in animation, `alt`/aria labels, and the existing colour tokens (`--ll-sage`, `--ll-warm-white`, `--ll-ink`).

### 4. Explicitly untouched
- `src/pages/Landing.tsx` sticky nav
- `src/components/Footer.tsx`
- All landing copy, toggle, CTAs, headlines
- Therapist dashboard widening from the previous turn (already applied)

## Technical notes
- No DB / RLS / edge-function changes — Journal still reads `check_ins` with the same query; filtering moves into the new UI shell.
- No new assets uploaded; hero mocks are pure JSX so they translate, stay crisp on retina, and don't bloat the bundle.
- `usePageMeta(PAGE_META.journal)` and `MobileBottomNav` stay in place so SEO + nav are unaffected.
