

## Goal
Rebuild the **client Dashboard** (`/dashboard`) and the **therapist Dashboard home view** (`/therapist`, Home tab) to match the editorial designs in the two PDFs. Keep the existing "I'm Spiraling" floating button and modal exactly as they are. Add an **Admin** quick-access button in the dashboard header for users whose role is `admin`.

## Client Dashboard — `/dashboard`

Replace the current Dashboard page with the structure from `theralink-client-dashboard.pdf`. All existing data hooks (`useDashboardData`, check-in counts, streak, therapist connection, risk flags, sign-out) stay; only the layout and visual composition change.

**Header (sticky, cream blurred)** — Theralink wordmark left (sage "link"), notification bell + circular avatar (initials `AO`-style gradient) right. **Admin role only**: insert a small dark-ink pill button **"Admin"** (Shield icon) immediately before the avatar that links to `/admin`. Render only if `userRole === 'admin'`.

**Hero greeting band** — soft sage→cream linear gradient (`#e8f0ec → #f0ece0`), 28px top padding:
- Eyebrow: weekday + date in sage uppercase tracked.
- Cormorant 32px headline: `Good {evening/morning/afternoon},` line-break, italic sage nickname.
- Body line: `You've checked in {N} times this week`.
- 7-day streak strip (M T W T F S S) — small rounded squares, sage filled with ✓ for completed days, faint cream for upcoming.

**Body (cream `#f7f4ef`, 20px gutter)**:
1. **Check-in CTA card** — dark-ink (`#1a1714`) rounded-[20px] card. White Cormorant headline "How are you feeling *right now?*" (italic word in muted gold), then 5 emoji tiles row (😔 😕 😐 🙂 😊) on translucent surfaces, then a sage primary button "Start check-in →" routes to `/check-in`.
2. **Next session card** — white, 1.5px border, 18px radius. Eyebrow "NEXT SESSION", therapist avatar tile (sage gradient initials), name, weekday · time, and a sage chip "{N} days" on the right. If no therapist connected, falls back to the existing connect-therapist banner.
3. **Recent check-ins card** — white card listing last 4 check-ins. Each row: small mood-emoji circle (colour-coded: red ≤2, rust ≤4, gold ≤6, sage ≤8, deep sage 9–10), date · time, feeling-tag chips (sage/rust/gold variants), and an italic muted reflection line below if present. Pulled from `recent_checkins` data already available.
4. **Between-session support** section eyebrow + 2×2 grid of `support-card` tiles (white, 1.5px border, hover lifts with sage border): Journal · Regulate emotions · Chat with Thera · Therapeutic Tools. Reuses the existing `SUPPORT_TILES` routes.
5. **Daily quote band** — soft cream-warm panel, gold italic Cormorant pull-quote sourced from the existing daily quote hook.

**"I'm Spiraling" floating button + modal** — UNCHANGED. Keep `EmergencyRegulationButton` + `SpiralSessionModal` exactly as they currently render (position, pulse animation, behaviour). Continues to show only when relevant (current logic preserved).

**Bottom nav** — keep `MobileBottomNav` as-is.

### Things removed from the current Dashboard
- Any leftover analytics/metric cards on the home view that aren't in the PDF (mood averages, weekly summary tile) — they stay reachable via `/progress`.
- `TherapistConsoleBanner` is replaced by the header Admin pill (for admins) and the existing console dropdown remains in the global header for therapists/moderators.
- The existing `AppTour`, `WelcomeBackModal`, `FirstVisitWalkthrough`, `InstallPrompt`, `SubscriptionSuccessModal`, `RiskFlagWarning`, `GettingStartedChecklist` continue to mount (they're overlays/banners, not page chrome).

## Therapist Dashboard — `/therapist` Home view

Rebuild the Home tab content (left intact: sidebar, deep-link routing, other tabs). Matches `theralink-therapist-dashboard.pdf`. All existing therapist data (clients list, today's sessions, alerts, quick note save) stays.

**Header strip** — Theralink wordmark, on the right: alerts pill `⚠ {N} alerts` (rust) when alert count > 0, and the therapist avatar (sage gradient initials).

**Hero greeting band** — same sage→cream gradient as the client. Eyebrow date, Cormorant 30px `Good {time-of-day},` italic `Dr. {LastName}`, sub-line `{N} sessions today · {N} active clients`.

**Stats grid (2×2)** — white cards, 1.5px border, 18px radius:
- Active Clients · "all engaged"
- Sessions Today · "next at {time}"
- Check-ins Today · "across all clients"
- Avg Client Mood · "{trend arrow} from last week" (rust if down, sage if up)

**Today's sessions** — eyebrow + list of session cards (white, 1.5px border): client avatar tile, name, "{time} · {Video/In-person} · {N} check-ins", small mood + stress score chips on the right, and two small action buttons "Open" (dark ink) + "Notes" (cream).

**Alerts section** (only if any exist) — eyebrow `⚠ NEEDS ATTENTION`, list of warm-cream cards with rust border for clients flagged (alert badge, message, "Reach out" rust pill button).

**Quick note card** — sage→cream gradient panel, eyebrow "QUICK NOTE", client `<select>` (warm-white, sage focus), `<textarea>` for the observation, right-aligned dark-ink "Save Note" button that flips to "✓ Saved" on success. Persists via existing therapist-notes path.

**Sidebar/other tabs** — Clients, Sessions, Notes, Settings, Admin tabs all retain their current routing and content (not in scope for this pass beyond inheriting the global cream/sage tokens already applied). The therapist `Admin` tab is already gated by role; no header change needed there.

## Admin button rule (applies to client dashboard header only)

In `DashboardHeader.tsx` (used by `/dashboard`): when `userRole === 'admin'`, render an extra pill button between the notification bell and the avatar:
- Label: **Admin**, Shield icon, dark-ink background, white text, `rounded-pill`, links to `/admin`.
- Hidden for all other roles (the existing console dropdown still surfaces `/admin` for admins via the Console menu — this pill is the new prominent shortcut).
- Mobile (≤sm): collapses to icon-only.

Therapist console keeps its existing Admin sidebar tab; not duplicated.

## Files

**Edited**
- `src/pages/Dashboard.tsx` — full layout rewrite to the editorial 5-section structure above; preserves data hooks, modals, spiraling button, mobile bottom nav.
- `src/components/dashboard/DashboardHeader.tsx` — add admin pill (role-gated), align with cream/sage editorial header.
- `src/pages/Therapist.tsx` (Home view section only) — replace current home content with hero band + stats grid + today's sessions + alerts + quick note; keep tab routing, sidebar, other views untouched.
- `src/components/therapist/GreetingHero.tsx`, `TherapistStatsGrid.tsx`, `TodaysAppointments.tsx`, `OnYourRadar.tsx` — reused/refactored to fit the new home composition (white cards, 1.5px borders, Cormorant headings, sage/rust/gold mood colours).

**New (small)**
- `src/components/dashboard/HeroGreeting.tsx` — sage→cream gradient hero used by client home (eyebrow date, Cormorant greeting, streak strip).
- `src/components/dashboard/CheckInPromptCard.tsx` — dark-ink check-in CTA with emoji row.
- `src/components/dashboard/NextSessionCard.tsx` — white card with therapist avatar + countdown chip.
- `src/components/dashboard/RecentCheckinsCard.tsx` — list of last 4 check-ins with mood dot + tags + reflection.
- `src/components/dashboard/BetweenSessionGrid.tsx` — 2×2 support tile grid.
- `src/components/therapist/dashboard/HomeView.tsx` — composes the new therapist home (greeting + stats + today + alerts + quick note).

**Not touched**
- `EmergencyRegulationButton`, `SpiralSessionModal`, and all `/spiral` flows.
- Routing, auth, data hooks, RLS, edge functions, i18n keys.
- Other client pages (Progress, Profile, Tools, Tracks, Circles, Auth) — already use the editorial system from earlier passes.
- Therapist tabs other than Home (Clients, Sessions, Notes, Settings, Admin).

## Verification
- `/dashboard` renders the 5-section editorial layout exactly as in the client PDF: gradient hero with weekday + Cormorant greeting + streak strip → dark-ink check-in CTA → next session card → recent check-ins → between-session 2×2 → daily quote band.
- "I'm Spiraling" floating button still appears in its current position with the same pulse animation; opening it still launches the existing spiral session modal — visually unchanged.
- Admin pill button appears in the dashboard header **only** when the signed-in user is `admin`, links to `/admin`, hidden for client/therapist/moderator.
- `/therapist` Home tab renders gradient hero with Dr. {Name}, 2×2 stats grid, today's sessions list with mood/stress chips, alerts strip (rust) when present, and the quick-note composer with Save Note → "✓ Saved" feedback. Other therapist tabs unaffected.
- All surfaces use the cream/sage editorial tokens (Cormorant headings, Outfit body, sage primary, rust alerts, gold accents).
- Mobile (393×587): both dashboards stack cleanly, no horizontal scroll, bottom nav respects safe-area; tablet/desktop centred container at 390–640px.

