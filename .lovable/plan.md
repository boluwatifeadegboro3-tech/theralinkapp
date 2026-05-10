## Goal

Approved therapists should not be dropped straight into the full Therapist Console after login. Instead, they land on a calm overview ("Therapist Home") that respects boundaries — today's sessions, a single safety-flag indicator, and one CTA into the console.

## What changes

### 1. New page: `/therapist-home`

A minimal, Notion-clinical landing tailored for therapists:

- Greeting band: "Good morning, {nickname}" + today's date.
- **Today's sessions** card — list of sessions scheduled for today (client first name + time + "Open prep" link). Empty state: "No sessions today."
- **Needs your attention** strip — single line, only renders if any active red-flag client exists (count + "Review in console"). Hidden by default if zero.
- **Quick actions** row: "Open Console", "Add session note", "Messages" — three quiet buttons.
- **Quiet Mode status pill** — shows current Quiet Mode state (e.g. "Quiet Mode on · session-prep only") with a link to settings.
- No caseload list, no analytics, no alerts feed. Anything heavier lives one click away in `/therapist`.

Reuses existing data hooks (`useTherapistData` / today's sessions, alerts count) — no new business logic.

### 2. Redirect approved therapists to `/therapist-home`

Update `src/pages/Auth.tsx` post-login branching: when `therapist_applications.status === 'approved'`, navigate to `/therapist-home` (still honoring `?redirect=` deep links).

Update `src/pages/Dashboard.tsx` therapist guard (lines that currently send approved applicants to `/therapist`) to send them to `/therapist-home` instead.

### 3. Console entry remains intact

`/therapist` keeps working exactly as today. The "Open Console" button on the new home routes there. Any existing deep links (e.g. message bell, session reminders) keep going directly to `/therapist?...` and bypass the home — only the cold post-login landing changes.

### 4. Router

Add `{ path: "/therapist-home", element: <TherapistHome /> }` in `src/App.tsx` with lazy import.

## Technical details

- New file: `src/pages/TherapistHome.tsx`.
- New file: `src/components/therapist/home/TodaySessionsCard.tsx` (small, presentational, fed from existing hook).
- Reuse: `useTherapistAlertsCount`, existing video-sessions hook for "today's sessions", `QuietModeCard` data shape (read-only badge, not the full editor).
- Styling: same tokens as Dashboard hero (forest green primary, cream surfaces, `md:ml-0 md:pl-12` left-pinned layout per app standard).
- No DB changes, no edge function changes.

## Out of scope

- No changes to the Therapist Console (`/therapist`) itself.
- No new notifications, no new Quiet Mode logic — just surface the existing state.
- Caseload-wide search (Phase 3 full) stays queued for later.