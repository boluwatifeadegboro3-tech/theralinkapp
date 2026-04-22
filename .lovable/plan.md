

## Goal
Three small, surgical edits to the client dashboard area:

1. Restyle the **Chat / Prep / Schedule / Workspace** quick-action pills in the therapist's `ClientDetailSheet` to match the reference image (pill-shaped, white, soft 1.5px sage border, bold dark icon + bold dark `Outfit` label, no shrunken buttons).
2. Make the **AppTour welcome modal** (image #2) appear **only once for brand-new first-time users** (right after they finish onboarding) and **never again**.
3. Make the **Therapist Console** reachable from the **client dashboard** as a prominent shortcut for users whose role is `therapist` (currently only buried inside the avatar dropdown — they have no obvious way back into their console).

Nothing else changes — Spiraling button, Admin pill, hero, check-in card, recent check-ins, between-session grid, daily quote all stay exactly as they are.

## 1. Quick-action pills — `ClientDetailSheet.tsx`

The current bar uses thin `variant="outline"` buttons that render small with muted icons. The reference image shows generously sized white pill buttons with a soft 1.5px hairline border and bold dark icon+label.

Change in `src/components/therapist/ClientDetailSheet.tsx` (lines ~213-264):
- Wrap buttons in a horizontally scrollable row on mobile (`flex gap-3 overflow-x-auto pb-1 -mx-1 px-1`) so all four are fully readable at 393px without squishing.
- Each button: `h-11 px-5 rounded-pill bg-card border-[1.5px] border-card-border text-foreground font-sans font-semibold text-sm gap-2 hover:border-primary/40 hover:bg-card shrink-0`.
- Icons: `h-4 w-4 stroke-[2.25]` (bolder stroke, current `text-foreground`, not muted).
- Drop `flex-1` and `min-w-[70px]` — pills size to content like the reference.
- Keep all `onClick` handlers and navigation targets unchanged.

Result matches image #1 exactly: four equal-height white pills, bold black icon + label, sage hover hint.

## 2. AppTour shown only once for new users — `src/components/onboarding/AppTour.tsx`

Currently `MAX_SHOWS = 3` and the tour fires for every signed-in user on every dashboard visit until the local counter hits 3.

Changes:
- Set `MAX_SHOWS = 1`.
- Gate the tour on **new users only**: in the same `useEffect`, skip if `profile.onboarding_completed_at` is missing OR older than 24 hours. Use `useAuth()` to read profile. This makes the modal appear exactly once, the first time a freshly onboarded user lands on `/dashboard`. Existing users who have already completed onboarding more than a day ago will not see it (clears any leftover from previous logic).
- Persist `theralink_tour_show_count = 1` after the single show so it can never re-fire even if profile timestamps change.
- Keep the dismiss/skip behaviour identical.

Acceptance: a brand-new account that just finished `/onboarding` sees the welcome modal once on their first dashboard visit. On every subsequent visit (including refreshes, sign-outs, returning days later), it never appears again. Existing users see nothing.

## 3. Therapist Console shortcut on the client dashboard — `DashboardHeader.tsx`

Therapists currently have to open the avatar dropdown to find their console. Add a prominent header pill next to the existing Admin pill, visible **only when `userRole === 'therapist'`** (admins already have their Admin pill; moderators get the existing dropdown link).

Change in `src/components/dashboard/DashboardHeader.tsx`:
- Right of `MessageNotificationBell`, before the Admin pill, insert:
  ```
  {userRole === 'therapist' && (
    <Link to="/therapist" aria-label="Therapist console"
      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-foreground text-background text-xs font-medium font-sans hover:bg-foreground/90 transition-colors">
      <Stethoscope className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">Console</span>
    </Link>
  )}
  ```
- Mobile collapses to icon-only (matches the existing Admin pill pattern).
- The avatar-dropdown "Therapist Console" entry stays as a secondary entry point.

## Files
**Edited**
- `src/components/therapist/ClientDetailSheet.tsx` — restyle the 4-button quick-action bar to match the reference pills.
- `src/components/onboarding/AppTour.tsx` — `MAX_SHOWS = 1`, gate to new users via `profile.onboarding_completed_at`, keep persisted counter.
- `src/components/dashboard/DashboardHeader.tsx` — add therapist-role "Console" pill (Stethoscope icon, dark-ink, links to `/therapist`).

**Not touched**
- I'm Spiraling button + modal, Admin pill, hero, check-in card, recent check-ins, between-session grid, daily quote, Mobile bottom nav.
- Therapist HomeView, TherapistHeader, alerts hook, RLS, edge functions, i18n keys, routing.

## Verification
- The Chat / Prep / Schedule / Workspace bar in the therapist client sheet renders as four white rounded pills with bold black icons + labels, matching the reference image; horizontally scrolls cleanly at 393px; all four navigation targets unchanged.
- A brand-new user who just completed `/onboarding` sees the "Welcome to Theralink 👋" tour exactly once on their first `/dashboard` visit, and never again on subsequent visits, refreshes, or sign-ins. Existing accounts (onboarded >24h ago) never see it.
- A signed-in **therapist** lands on `/dashboard` and sees a dark-ink **Console** pill (stethoscope icon) in the header that takes them straight to `/therapist`. Clients (non-therapists) see no such pill. Admins continue to see the Admin pill.

