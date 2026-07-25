# Fix Pack: Dashboard, Settings, Nav, Routing & Responsive Fit

Scoped bug/UX pass. No new features, no redesigns. Grouped by area.

## 1. Therapist mobile nav — missing views
`TherapistBottomNav` only surfaces 5 items (Home, Clients, Tasks, Requests, Profile). Thera Insights, Notifications, and Analytics are unreachable on mobile.
- Collapse the bar to 5 primary items + a "More" sheet (opens a bottom sheet listing Workspace, Thera Insights, Notifications, Analytics, Settings, Billing).
- Route each entry through the same `onViewChange` handler used by the sidebar.

## 2. "Opening your Theralink space…" screen
The extra loading screen after the branded splash is redundant.
- Remove the intermediate `AuthenticatedRedirect` / auth-hydration loader UI; keep the branded splash only, then navigate straight into the target route.

## 3. Today's Focus flicker on load
The "Shaping today for you…" placeholder shows large centered text (image 3) while `generate-focus-plan` runs.
- Replace the placeholder with a compact skeleton (title bar + 3 short lines) inside the card so layout stays stable and doesn't dominate the viewport.

## 4. Pricing card layout (image 4)
Copy is wrapping badly in tablet.
- Widen columns, remove forced line-breaks, normalize `£29/m` → `£29/mo`, align tick rows, and stop the "Best Value" badge from clipping the card border.

## 5. Settings — remove sections & save button
Client Settings page:
- Remove "Public profile and discoverability" section entirely for clients (keep therapist-only in therapist settings).
- Remove the "Wellness nudges" toggle from the Notifications section.
- Remove the global "Save changes" button; wire every field through the existing `useProfileAutosave` hook so edits persist on blur/toggle.
- Fix the Theme selector so switching Light/Dark/System immediately applies (currently the value writes to profile but never calls the theme provider).

## 6. Notifications actually working
- Audit every toggle in Notification Preferences (email, push, session reminders, message alerts, weekly digest). Ensure each writes to `notification_preferences` and is respected by the corresponding edge functions / push scheduler.
- Verify the bell routes correctly and marks-as-read on open.

## 7. Progress page clarity (image 5)
"Mood chart" and "Growth timeline" are unlabeled/confusing.
- Add a one-line caption under each: Mood chart → "Daily mood scores over the selected range (1 low — 10 high)". Growth timeline → short legend explaining bar colors (green = improving, amber = steady, red = struggling).
- Add axis labels (dates on X, 1–10 on Y) and a small legend key.

## 8. Today's Focus "write down" actions route wrong
Any action whose verb/kind is `write`, `journal`, `reflect`, or contains "write down" currently opens Check-in history.
- Route these to `/journal/new?prompt=<encoded>` instead. Keep check-in routing only for explicit `check_in` action kinds.

## 9. "Thera wants to ask you something" — auto-start conversation
Tapping "Talk to Thera" opens `/support-chat?from=thera_opener&ref=…`, but Thera doesn't always speak first (image 6 shows the card).
- Confirm `SupportChat` primes the opener as an assistant message on mount when `from=thera_opener` is present, regardless of chat history state. Fix the guard that skips priming for returning users.

## 10. Responsive fit on PC / tablet
Several client screens use `max-w-*` centering on a cream background, leaving unused space and, on some cards, causing overflow/freeze on click.
- Audit Dashboard, Progress, Reflections, Journal, Profile, Settings, Support Chat: ensure each uses the existing `DesktopShell` (sidebar + main + optional rail) on `lg+` and fills the viewport without horizontal overflow.
- Fix cards/buttons that appear unresponsive on click (likely stale/blocked pointer handlers behind an invisible overlay — inspect z-index / `pointer-events` on shell wrappers). Sweep the known offenders: Today's Focus CTAs, Between-session support tiles, Quick action hub cards, Sidebar links.

## Technical notes
- Files likely touched: `TherapistBottomNav.tsx` (+ new `TherapistMoreSheet.tsx`), `AuthenticatedRedirect.tsx`, `YourPathTodayCard.tsx`, dashboard skeletons, `Pricing.tsx` / therapist billing view, `src/pages/Settings.tsx` (client), `NotificationPreferencesCard.tsx`, theme provider hookup, `Progress.tsx` chart components, focus-action router in `useFocusActionPlan`, `SupportChat.tsx` primeFromContext, `DesktopShell.tsx` wrappers.
- No schema changes required.
- Verify with typecheck + Playwright screenshots at 393px, 820px, 1440px for Dashboard, Progress, Settings, Therapist workspace.

## Out of scope
Any new feature, redesign of visual language, or backend model changes beyond wiring the existing notification toggles to their edge functions.