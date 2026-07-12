# Therapist bottom navigation redesign

Give the therapist workspace its own bottom navigation instead of the client footer, and add a proper Requests inbox so every tab lands on a fully populated therapist view.

## New footer (mobile / below lg)

```text
Home | Clients | Tasks | Requests | Profile
```

Each tab immediately renders its view inside `/therapist` — no intermediate screens, no client-shell duplication.

| Tab | Icon | Opens | Content |
|---|---|---|---|
| Home | Home | `dashboard` view | Today's schedule, upcoming sessions, session requests, connection requests, clients requiring attention, AI Practice Insights, recent activity, quick actions, practice statistics |
| Clients | Users | `clients` view | Active clients, pending connections, session requests, search + filters, client profiles, AI Session Prep, notes, assignments |
| Tasks | CheckSquare | `tasks` view | Today's tasks, upcoming sessions, notes awaiting completion, assignments awaiting review, follow-ups, reminders, calendar, pending admin actions, overdue tasks |
| Requests | Inbox | `requests` view (new) | Unified inbox for connection + session requests, received & sent, with status tags |
| Profile | UserCircle | `profile` view | Professional profile, verification, practice info, availability, pricing, calendar + Zoom integrations, notifications, security, settings, edit profile |

## Requests view (new)

A single inbox screen with two axes of filtering:

- **Type tabs:** All · Connection requests · Session requests
- **Direction toggle:** Received / Sent
- **Status chips:** Pending · Accepted · Declined · Cancelled

Each row shows: requester/recipient name, type badge (Connection / Session), status badge (color-coded), timestamp, and inline actions (Accept / Decline for received-pending; Cancel for sent-pending; View details otherwise). Data comes from the existing `session_requests` and connection-request tables already wired up on the Home dashboard — this view just consolidates and filters them.

## Changes at a glance

1. **New `TherapistBottomNav` component** — mobile-only (hidden at `lg+`), portal-mounted, matches the sage active-state styling used elsewhere. Items dispatch to the parent's `setActiveView` (or push `?view=` for direct linking).
2. **`Therapist.tsx`** — add `'requests'` to `TherapistView`, include it in the URL sync whitelist, and add a `case 'requests'` branch rendering `<TherapistRequestsView />`.
3. **New `TherapistRequestsView` component** — the inbox described above, reusing existing request-data hooks/queries.
4. **`TherapistSidebar`** — add a Requests entry (Inbox icon) so desktop matches mobile.
5. **`TherapistLayout`** — render `<TherapistBottomNav />` at the bottom of the main pane; keep `pb-24` spacing.
6. **`MobileBottomNav`** — suppress rendering when the user is on any `/therapist*` route so the two nav bars never stack. The existing therapist "Clients" portal item is removed from the client footer since therapist screens now own their own nav.
7. **Home always returns to therapist workspace** — Home tab sets view to `dashboard` and, if the URL isn't `/therapist`, navigates there first.

## Out of scope

- No changes to the desktop right-rail or existing dashboard cards' internals — Home keeps its current composition.
- No changes to client-side navigation.
- Email sender/branding work from the previous message is not part of this plan.

## Technical notes

- `TherapistView` union extended: `'dashboard' | 'clients' | 'tasks' | 'workspace' | 'admin' | 'settings' | 'profile' | 'requests'`.
- URL sync in `Therapist.tsx` (`validViews` array) updated to include `'requests'`.
- `TherapistBottomNav` uses `createPortal` to `document.body` and `fixed bottom-0` with `env(safe-area-inset-bottom)` padding, mirroring `MobileBottomNav` styling for visual consistency.
- `MobileBottomNav` early-returns `null` when `location.pathname.startsWith('/therapist')` and `userRole === 'therapist'`.
- Requests view queries: `session_requests` filtered by `therapist_user_id` for received and `requester_user_id` for sent; connection requests read from `therapist_clients` where `status = 'pending'` (received) plus any outbound invites table already in use by `AddClientDialog`.
