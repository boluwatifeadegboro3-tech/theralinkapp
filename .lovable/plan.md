# Plan — Notification centre + cleanup pass

Five things in one ship: the new notification centre (clients + therapists), three small fixes you flagged, and a clear answer on how you approve discoverability listings as an admin.

## 1. Notification centre

### Data

New table `notifications` (RLS, owned by `user_id`):

- `user_id`, `kind` (enum text), `title`, `body`, `route` (deep link path), `data` (jsonb for ids), `read_at` (nullable), `dismissed_at` (nullable), `created_at`.
- Index on `(user_id, created_at desc)` and `(user_id, read_at)`.
- RLS: owner can `SELECT`/`UPDATE`/`DELETE` their own rows; inserts come from edge functions (service role) or specific trigger functions.

New table `notification_preferences` (one row per user):

- `user_id` (pk), one boolean per push category. Clients default all to **false**. Therapists default `push_session_request=true`, `push_new_connection=true`, rest false.
- RLS: owner only.

### Triggers (server-side, so no client can fake)

All as `SECURITY DEFINER` Postgres functions firing on relevant tables, never on absence:

- Therapist side: row inserted in `session_requests` → notify therapist; row inserted in `therapist_clients` (status accepted) → notify therapist; row inserted in `shared_entries` (or equivalent share table) → notify therapist; pre-session digest cron writes a notification 24h before each scheduled session; `therapist_applications.status` change to approved/rejected → notify therapist. Product/system updates inserted manually from an admin tool.
- Client side: `therapist_clients` accepted → notify client; new row in `messages` from a therapist → notify client; `session_requests.status` change to accepted → notify client; explicit user-set reminders (`user_reminders` rows the client created themselves) fire via existing reminder cron and write a notification.
- Hard rule baked in: **no trigger ever fires from absence, inactivity, streak loss, or low check-in count**. The only allowed sources are real inbound events.

### Frontend

- `useNotifications()` hook: `useQuery` of recent 50, plus realtime channel subscription for new inserts.
- `NotificationBell` component placed in `DashboardHeader` (client) and the therapist console header. Shows a 6px sage dot (`bg-primary/70`) when any `read_at is null`. No red. No count badge. Tapping navigates to `/notifications` with a 400ms soft transition (already in `SoftTransition`).
- `/notifications` page: Cormorant Garamond heading; "Mark all as read" text link top-right; grouped by **Today / This week / Earlier** (computed client-side from `created_at`); each card shows kind-icon + title + body + relative time (`date-fns formatDistanceToNow`). Unread = `bg-primary/[0.04]`, read = `bg-card`. Each card is a single tap that updates `read_at` and navigates to `route`. Right-edge × dismisses (sets `dismissed_at`); swipe-left also dismisses via `framer-motion drag`. Empty state: italic Cormorant "You're all caught up."
- Settings → Notifications section: per-category push toggles, off by default for clients, with copy that explains push is opt-in. Therapists see the same panel but with two categories pre-on.

### Routing per kind (deep links)

Therapist: `session_request` → `/therapist?tab=requests&request={id}`; `client_connected` → `/therapist/client/{clientId}`; `shared_entry` → `/therapist/client/{clientId}?entry={entryId}`; `pre_session_digest` → `/therapist/client/{clientId}?tab=digest`; `discoverability_decision` → `/therapist?tab=settings#discoverability`; `system_update` → in-app info modal or `route` URL.

Client: `connection_accepted` → `/my-therapist`; `therapist_message` → `/messages?thread={id}`; `session_request_accepted` → `/my-therapist`; `self_reminder` → `/check-in`; `system_update` → info screen.

### Crisis stays out

Crisis keywords / risk flags continue to route directly to `/get-help` and never insert a row into `notifications`. Documented in the trigger comments.

## 2. Revert the "Right now" section

Remove the two things I added on top of the Dashboard in the last ship:

- The "I just need somewhere to be" link card above `MomentsGrid`.
- The `SpiralMentionNudge` above `NextSessionCard`.

Leave `MomentsGrid` itself, `BetweenSessionGrid`, and the rest exactly as they were. The cold-reset tile in BetweenSessionGrid and the `/tools/tipp` deep link for "I'm angry" also revert if you want full revert — I'll keep `/tools/cold-reset` and `/tools/tipp` as routes (no harm) but restore the original "I'm angry" → `/emergency-calm?start=breathing` Moment routing. Confirm if you want those reverted too or kept.

## 3. Bottom nav — come back on any upward scroll

In `MobileBottomNav.tsx`, drop the `nearBottom` requirement. Logic becomes: visible when within 10px of the top OR when the latest scroll delta is upward (any amount ≥1px). Hide on downward delta ≥2px. No need to reach the page bottom. iOS safe-area padding stays.

## 4. Therapist signup — kill the flash and the header bleed (attachments 1 & 2)

Attachment 2 shows the dashboard/landing page bleeding through for a frame before `TherapistSignup` mounts (the "Update now / Not now" Theralink-now-understands banner and the cream confetti background). Attachment 1 shows the "Join as a Therapist" heading ghosted behind the sticky THERALINK header on step 2.

Fixes:

- `TherapistSignup.tsx`: render a solid `bg-background` full-screen wrapper from the first paint so the previous page never shows through during the lazy-load. Pair with a tiny `Suspense` fallback that matches the form's background so there is no flash.
- Add `position: relative; z-index: 50; background: var(--background)` to the THERALINK header inside the signup wizard so the "Join as a Therapist" page title cannot ghost through it. Add `pt-{header-height}` to the content wrapper so the title doesn't collide.
- Make sure the signup route does not mount the `MobileBottomNav` or dashboard chrome — confirmed by route, but I'll double check.

## 5. How you approve discoverability listings as an admin

Today, therapist applications live in `therapist_applications`. Approval and discoverability are reviewed in **Admin → Therapist Applications** (`/admin`, "Therapist applications" tab). Each pending row has Approve / Reject buttons. Approving sets `status='approved'`, flips the therapist to discoverable in the marketplace (if their bio is filled), and now also writes a `discoverability_decision` notification to that therapist so they see it in their notification centre. Rejecting writes the same notification with the rejection reason in the body. No separate "discoverability review" screen — it is the same review that gates marketplace visibility.

If you want discoverability to become a **second, separate** review (i.e. accept the therapist into the platform first, then a second admin step to make them publicly listed), say so and I'll add a `discoverability_status` column to `therapist_applications` and a second tab in the admin panel.

## QA / how to test

1. **Trigger a therapist notification**: from a separate client account, send a session request via Find Support. Therapist account's bell shows a sage dot within seconds (realtime). Open `/notifications` → newest "New session request" card tappable → lands on the request detail.
2. **Trigger a client notification**: from the therapist account, accept that request. Client's bell shows a dot → `/notifications` → "Your therapist accepted your request" → lands on `/my-therapist`.
3. **Mark all as read**: tap the link top-right → all cards lose sage tint, bell dot disappears.
4. **Swipe-dismiss / ×**: works on individual cards; row gets `dismissed_at` and disappears.
5. **Empty state**: dismiss everything → "You're all caught up." in italic Cormorant.
6. **Push opt-in (client)**: Settings → Notifications. All toggles default off. Toggling on requests browser push permission only at that moment.
7. **No absence notifications**: skip check-ins for 3 days; query `notifications` for your user — zero rows added by inactivity. There is no cron path that can insert one.
8. **Crisis isolation**: type a crisis keyword in journal/chat → red banner to `/get-help` fires as today, but `notifications` table receives nothing.
9. **Admin approval**: log in as admin → `/admin` → Therapist applications tab → Approve a pending therapist → that therapist receives a `discoverability_decision` notification.

## Files

New: `supabase/migrations/<timestamp>_notifications.sql`; `src/hooks/useNotifications.ts`; `src/components/notifications/NotificationBell.tsx`; `src/components/notifications/NotificationCard.tsx`; `src/pages/Notifications.tsx`; `src/components/settings/NotificationPreferences.tsx`.

Edited: `src/App.tsx` (route + lazy import), `src/components/dashboard/DashboardHeader.tsx` and the therapist console header (bell), `src/pages/Settings.tsx` (preferences section), `src/pages/Dashboard.tsx` (revert sit card + nudge), `src/components/MobileBottomNav.tsx` (drop nearBottom), `src/pages/TherapistSignup.tsx` (background + header z-index), `src/components/admin/TherapistApplicationsTab.tsx` (insert decision notification on approve/reject).

No client-visible breaking changes outside the items above.
