

## Goal
Apply the visual design from the prototype (sidebar nav, stat cards, two-column layout, mood/stress bars, tag chips, alert badges, fade-up animation) to the existing therapist Command Center, while keeping all current data sources, RLS, routing, and feature wiring intact.

## What this is
A **visual refresh** of the therapist console, not a rebuild. The prototype is a static mockup with hardcoded data — we keep all real data flows and apply its layout, typography, spacing, and color treatments.

## Scope

### 1. Layout shift — sidebar + main grid (desktop only)
- Add a left sidebar at `md+` (240px wide, sticky) holding the 5 primary views (Dashboard, Clients, Sessions, Notes, Insights) — these map 1:1 to existing `view` URL params already handled by the console.
- Main column becomes a `max-w-[1280px]` content area with the existing top bar.
- Mobile: keep current bottom-nav / single-column flow unchanged. Sidebar is hidden below `md`.
- Therapist profile mini-card pinned at the bottom of the sidebar (avatar + name + active client count, all from existing profile data).

### 2. Top bar refresh
- Greeting line: "Good morning/afternoon/evening, {therapist nickname or first name}" (use existing `useAuth` profile).
- Subline: "{Day}, {Date} · {N} sessions today" computed from existing `therapist_client_video_sessions` query.
- Alert pill on the right showing live count of clients with active risk flags (existing data) — clicking jumps to the Insights tab filtered to flagged clients.
- "+ New Client" button reuses existing invite-client modal.

### 3. Stat cards row (4 cards)
Reuse existing aggregations, restyled to match prototype (rounded 18px, 1.5px border `#ece9e4`, subtle icon top-right, sub-label below value):
- Active Clients · "{N} all engaged"
- Sessions This Week · "{N} remaining"
- Check-ins Today · "across all clients" (sum from existing check-in queries)
- Avg Client Mood · 7-day rolling avg with delta vs prior 7-day window (already computed in `SessionSnapshotStrip` logic — extract helper)

### 4. Two-column body
**Left (≈60%) — All Clients list**
- Replace current client card style with the prototype's row: avatar circle (initials, generated color from existing `customColor` or hash), name + alert inline, "Next: {session} · {N} check-ins" subline, up to 2 feeling-tag chips, two compact mood/stress bars, chevron.
- Filter chips at top: All / Alerts / Today (Today = clients with a session scheduled in next 24h).
- Alert variant: light pink background `#fffaf9`, border `#fad4d0`, inline warning text from existing risk_flags reason.
- Click row → existing `ClientDetailOverview` opens (no behavior change).

**Right (≈40%) — three stacked cards**
- **Today's Sessions** — list of today's `therapist_client_video_sessions` with mood/stress mini-badges + "View Digest" (opens existing `PreSessionDigest`) + "Start Session" (existing video-call link).
- **Alerts** — clients with active risk flags, "Review Check-ins →" deep-links to client detail with check-ins tab.
- **Quick Note** — free-text textarea + Save, persists to existing `therapist_quick_notes` table (no schema change; uses existing `QuickNote` component logic).

### 5. Visual tokens (apply via Tailwind, no new design system)
- Tag chips: 10 existing feeling tags get pastel bg/text/border via a single `tagColors` map in `src/lib/tagColors.ts`.
- Mood bars: horizontal 6px bar, width = `value*10%`, color via existing `moodColor()` helper (already in repo).
- Fade-up entrance animation on stat cards + client rows (staggered 50ms) — use existing `animate-fade-up` if present, otherwise add one keyframe to `index.css`.
- Fonts: use existing project fonts. **Do not add Outfit/Playfair from Google** — keeps bundle and CSP unchanged.

### 6. Out of scope (explicitly)
- No backend, RLS, RPC, or schema changes.
- No new routes — sidebar items map to existing `view` URL params.
- No mobile redesign — current mobile layout is preserved as-is.
- No changes to the Pre-Session Digest, Check-in flow, or any client-facing screen.
- Prototype's hardcoded clients/sessions are reference only — all data continues to come from existing hooks.

## Files to change

**New**
- `src/components/therapist/dashboard/TherapistSidebar.tsx` — desktop-only sidebar with nav items + therapist mini-profile
- `src/components/therapist/dashboard/StatCard.tsx` — reusable styled stat card
- `src/components/therapist/dashboard/ClientListRow.tsx` — restyled client row with mood/stress bars + tag chips
- `src/components/therapist/dashboard/TodaysSessionsCard.tsx`
- `src/components/therapist/dashboard/AlertsPanelCard.tsx`
- `src/components/therapist/dashboard/QuickNoteCard.tsx`
- `src/components/ui/MoodBar.tsx` — small reusable mood/stress bar
- `src/lib/tagColors.ts` — pastel color map for the 10 feeling tags

**Edited**
- `src/pages/Therapist.tsx` (or current console entry) — wrap dashboard view in new sidebar + 2-column layout at `md+`
- `src/components/therapist/SessionSnapshotStrip.tsx` — extract 7-day mood-delta helper for reuse in stat card
- `src/index.css` — add `fade-up` keyframe + `.fade-up-{1..5}` delay utilities (only if not already present)
- `src/i18n/locales/en/therapist.json` — new strings: `dashboard.greeting.morning/afternoon/evening`, `dashboard.stats.*`, `dashboard.filters.all/alerts/today`, `dashboard.quickNote.placeholder`, `dashboard.alerts.reviewCheckins` (other 14 locales fall back to English per project's existing i18n pattern)

## Verification
- Desktop ≥ `md`: sidebar visible, 2-column layout, stat cards animate in, all clicks land on existing screens.
- Mobile (< `md`): identical to today — no sidebar, no layout change, no regressions.
- Greeting reflects current time and therapist's nickname.
- Alert pill count matches Insights tab risk-flag count.
- Tag chips render for all 10 known feelings; unknown tags fall back to neutral grey.
- Quick Note save round-trips to `therapist_quick_notes` and persists across reload.
- Lighthouse on `/therapist`: no regression in LCP/CLS; no new fonts loaded over network.

