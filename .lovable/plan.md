## Plan

### 1. Landing toggle — make the "I'm a therapist / I need support" toggle clearly clickable
File: `src/pages/Landing.tsx` (audience toggle area)
- Add a small instructional label above the pill: "Tap to switch view" with a subtle pointer/arrow icon.
- Add visible hover/active states on the inactive option (underline + cursor-pointer + slight scale) and a soft pulse on first paint so the inactive side reads as interactive.
- Add `aria-pressed` and `role="tab"` semantics for clarity.

### 2. Find a Therapist — redesign to match `ConnectionFlow.pdf`
File: `src/pages/TherapistMarketplace.tsx` + `src/components/marketplace/TherapistCard.tsx`
Mirror the PDF layout while keeping existing live data from `useTherapistMarketplace`:
- Header: "Find Support" + subline "Browse vetted therapists and request a session."
- Search input styled as the PDF pill with magnifier icon.
- Horizontal scrollable tag chips sourced from `FOCUS_AREAS` (All + top specialties). Single-select filter.
- Card: avatar circle (colored initials fallback), name + title, specialty chips, short bio (line-clamp 2), availability line ("Next available: …" — fallback to "Accepting new clients" when unknown), star rating + review count, and a primary "Request session" button that flips to "Requested ✓" pill once pressed (uses existing `therapist_clients` insert flow).
- Connected banner at top when the user already has an active therapist (links to `/my-therapist`).
- Floating "View pending requests" button when there are pending rows.

Things filtered out (kept off the card to match the PDF's simplicity): price range slider, currency badges, verified badge text (kept as a small check on the avatar only), filter sheet. Price filter and advanced filters are removed from the page; specialty chip strip replaces them.

### 3. Progress page — replace current implementation with the PDF design
File: `src/pages/Growth.tsx` (route already used for progress) — rebuild as a "Progress" screen:
- Header "Progress — How you've been doing — honestly." with Week / Month toggle.
- Weekly summary sentence (computed from check-ins).
- 4 stat tiles: Avg mood, Avg stress, Check-ins, Day streak.
- Mood line chart (week) / bar chart (month) drawn with inline SVG (no chart lib).
- Best day / Hardest day cards.
- Mood vs Stress horizontal bar comparison.
- Top themes this week (from `check_in_themes`).
- Check-in streak strip with day badges.
Pulls from existing hooks: `useDashboardData`, `useGrowthData`, plus a direct query for themes. No backend changes.

### 4. Next-session pill (third attachment) for clients
- The `NextSessionCard` component already exists. Add the compact pill variant matching the screenshot (`📅 Thu 12 Jun · 2:00 PM · Dr. Sarah Okonkwo`) and render it:
  - On the client Dashboard at the very top of the main column (above existing cards).
  - On the new Find a Therapist page below the connected banner.
  - On the new Progress page header.
- New component `src/components/client/NextSessionPill.tsx` reusing the same query logic as `NextSessionCard`, rendered as a single rounded pill with calendar icon.

### Out of scope
No DB migrations, no auth/role changes, no therapist portal changes.
