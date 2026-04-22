

## Goal
Make the client `/dashboard` and therapist `/therapist` Home view match the two PDFs **exactly** (header, hero, cards, colours, spacing, typography). Keep these untouched per prior instruction:
- "I'm Spiraling" floating button + `SpiralSessionModal` (unchanged)
- Admin pill button in client header (already added, keep)
- All existing data hooks, RLS, edge functions

## Client Dashboard — `/dashboard`

### Header (`DashboardHeader.tsx`) — slim down to match PDF
The PDF header has only: **Theralink wordmark** (sage "link") · spacer · **notification bell** · **avatar gradient circle** (initials, `linear-gradient(135deg, #4a7c6a, #c47ec4)`). No Resources or Console dropdowns.

Replace current header markup with:
- Sticky cream-blurred bar (`bg-background/85 backdrop-blur-xl`, `border-b border-card-border`).
- Left: Cormorant `Theralink` wordmark, "link" in sage.
- Right: `MessageNotificationBell` · **Admin pill** (Shield icon, dark-ink, `userRole === 'admin'` only — kept) · circular **avatar** linking to `/profile` showing initials from `profile.nickname` over the sage→pink gradient.
- Move the Resources / Console / Settings entries into the avatar's dropdown menu (so power-user navigation isn't lost) — Resources items, Console (role-gated), Settings, Sign out. This keeps the bar visually clean while preserving every existing destination.

### Page body composition
Remove the leftover "You've checked in today ✓" pill card. Hero already shows weekly count. Re-order to PDF exact order:
1. **HeroGreeting** (cream→sage gradient band, weekday eyebrow, Cormorant 32px greeting, italic sage nickname, body line, 7-day streak strip) — already correct.
2. **CheckInPromptCard** (dark-ink panel, 5 emoji tiles, sage "Start check-in" pill) — already correct, but render **always** (PDF shows it regardless of today's check-in state). After today's check-in, label flips to *"Add another reflection"* with the same dark-ink card so the dashboard never collapses to an empty surface.
3. **NextSessionCard** — already correct.
4. **RecentCheckinsCard** — rewrite tag colour mapping. PDF uses per-feeling palette:
   - `anxious/frustrated` → red `#fef3f2/#c0392b`
   - `overwhelmed` → amber `#fff5e6/#c07000`
   - `hopeful/calm` → green `#f0faf4/#1e7c4c`
   - `grateful` → blue `#f0f9ff/#0369a1`
   - `lonely` → purple `#fdf4ff/#7e22ce`
   - `sad` → indigo `#eff6ff/#1d4ed8`
   - `focused` → teal `#f0fdfa/#0f766e`
   - `tired` → violet `#f3f0fc/#6c3fc7`
   - fallback → neutral grey
   Add this `TAG_COLOURS` map (inline literals are intentional — the spec is explicit and these stay scoped to one component, not the global token system). Reflection moves below the tag row, italic muted, indented to align under the text column (`paddingLeft: 46`).
5. **BetweenSessionGrid** — already correct.
6. **Daily quote band** — already correct.

### Spiral button + bottom nav + overlays
Untouched.

## Therapist Dashboard — `/therapist` Home view

### Header (`TherapistHeader.tsx`) — match PDF
Strip to: Theralink wordmark · `{N} alerts` rust pill (only when alerts exist, derived via a small `useTherapistAlertsCount` query — counts active risk flags across this therapist's clients) · circular **`DR` avatar** (sage gradient) linking to `/therapist?view=settings`. Drop the Search toggle, the standalone Settings icon, and the Therapist badge from this bar (search lives on the Clients view already).

### `HomeView.tsx` composition (already very close — small fixes)
- Remove the duplicated alerts pill at the top of the body (now lives in `TherapistHeader`).
- Stats grid: tighten to 2×2 with stat number first (Cormorant 30px), then label, then sub line — drop the icon chip + arrow row at the top of each card so it matches the cleaner PDF stat tile.
- Today's sessions: already correct; ensure the `M {n}` / `S {n}` chips render on mobile too (PDF shows them inline always — drop the `hidden sm:flex`).
- Alerts section: title eyebrow `⚠ Needs attention` already correct. Adjust each alert tile bg to soft cream `#fffaf9` with `1.5px solid #fad4d0`, message text rust, "Reach out" rust pill — already implemented, swap the inline gradient bg literal for `bg-[#fffaf9]` to match the PDF exactly.
- Quick note panel: change gradient to PDF spec `linear-gradient(135deg, #f0ecff 0%, #e8f6f2 100%)` (lavender → mint) to differentiate from the hero band; everything else stays.

### Other therapist views (Clients/Sessions/Notes/Settings/Admin)
Not touched — out of scope, the PDF only shows Home.

## Files

**Edited**
- `src/components/dashboard/DashboardHeader.tsx` — slim to wordmark + bell + Admin pill + avatar dropdown housing Resources/Console/Settings/Sign-out.
- `src/components/dashboard/RecentCheckinsCard.tsx` — per-feeling tag colour map + reflection moves under the tag row with `pl-[46px]`.
- `src/components/dashboard/CheckInPromptCard.tsx` — accept `todayCheckedIn` prop to flip headline + button label after a check-in instead of collapsing.
- `src/pages/Dashboard.tsx` — drop "checked in today" pill, always render `CheckInPromptCard` (with `todayCheckedIn` prop).
- `src/components/therapist/TherapistHeader.tsx` — minimal Theralink + alerts pill + DR avatar; drop search toggle + Therapist badge + standalone settings.
- `src/components/therapist/dashboard/HomeView.tsx` — remove top alerts pill, simplify stat tiles (number-first), always-show mood/stress chips, swap alert-tile bg literal, swap quick-note gradient to lavender→mint.

**New**
- `src/hooks/useTherapistAlertsCount.ts` — small hook returning `{ count }` of active alerts across the therapist's clients (drives the new header pill).

**Not touched**
- `src/components/dashboard/HeroGreeting.tsx`, `NextSessionCard.tsx`, `BetweenSessionGrid.tsx` — already match the PDF.
- `EmergencyRegulationButton`, `SpiralSessionModal`, `MobileBottomNav` — preserved as-is.
- `src/pages/Therapist.tsx` view-switching, data fetching, RLS, edge functions, i18n.

## Verification
- `/dashboard` header shows only Theralink · bell · (Admin pill if admin) · gradient avatar; clicking avatar opens dropdown with Resources/Console/Settings/Sign-out.
- Hero, check-in CTA, next session, recent check-ins, between-session grid, daily quote render in PDF order; no "You've checked in today" pill remains.
- Recent check-ins use the per-feeling palette (anxious red, hopeful green, lonely purple, etc.); reflection sits beneath tags, italic muted, indented under the text column.
- Check-in CTA card persists all day; after today's check-in, headline + button reflect a follow-up state.
- "I'm Spiraling" button still floats with original pulse + behaviour.
- `/therapist` header shows Theralink · `⚠ N alerts` rust pill (only when alerts exist) · DR avatar.
- HomeView body: hero gradient → 2×2 stats (number-first) → today's sessions with mood/stress chips visible on mobile → alerts list (cream `#fffaf9`, rust border) → quick-note panel with lavender→mint gradient and Save Note → "✓ Saved" toggle.
- Mobile (393×587): both screens stack cleanly, no horizontal scroll, bottom nav respects safe-area; tablet/desktop remains centred at ≤640px container.

