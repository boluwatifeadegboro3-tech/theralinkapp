

# Push Notifications for All Key Events

## Overview

Currently, only **Daily Quotes** and **Wellness Nudges** send actual push notifications. Four important notification types are missing push delivery. This plan adds real push notifications to all of them.

## What Will Be Added

| Notification | Trigger | Push Message |
|---|---|---|
| **Assessment Reminders** | Bi-weekly (already has cron job) | "Time for your bi-weekly check-in. Track your progress." |
| **Therapist Replies** | When a `message_notification` is inserted for a user | "Your therapist sent you a message." |
| **Streak At Risk** | Daily cron check -- user had a streak of 3+ days but hasn't checked in today | "Don't lose your X-day streak! Check in now." |
| **Circle Session Reminder** | Daily cron -- circle session is happening today | "Your circle session is today at [time]." |

---

## Technical Details

### 1. Fix `send-assessment-reminder` edge function

Replace the placeholder stub with the same VAPID Web Push logic used in `send-daily-quote` and `send-wellness-nudge`. It will actually send push notifications to users whose assessments are overdue.

### 2. New edge function: `send-therapist-reply-push`

- Triggered client-side when a therapist sends a message (after the `message_notifications` insert).
- Looks up the recipient's `push_subscriptions` and sends a push with title "New message from your therapist" linking to the chat.
- Alternatively, a database trigger on `message_notifications` could call this, but calling from the client after insert is simpler and matches existing patterns.

**Approach change**: Instead of a separate function, we will add push notification sending directly inside the existing flow where `message_notifications` rows are inserted. A new edge function `send-push-for-notification` will accept a `user_id` and payload, and send the push. This keeps it reusable.

### 3. New edge function: `send-streak-reminder`

- Scheduled via pg_cron (daily at ~8 PM UTC).
- Queries `check_ins` for users who:
  - Had a check-in yesterday (streak is alive) but not today.
  - Have a streak of 3+ days (worth preserving).
  - Have push subscriptions.
- Sends: "Don't lose your X-day streak! Check in before midnight."
- Links to `/checkin`.

### 4. New edge function: `send-circle-session-reminder`

- Scheduled via pg_cron (daily, early morning).
- Queries `circles` for circles whose `day_of_week` matches today's day.
- Gets all `circle_members` with status `active` for those circles.
- Sends push: "Your circle '[name]' meets today at [time]."
- Links to `/circles`.

### 5. Shared push utility

To avoid duplicating the ~100 lines of VAPID/push code across every function, we will create a shared `_shared/push-utils.ts` file that all edge functions can import from. This deduplicates `importVapidKeys`, `createVapidAuthHeader`, and `sendPushNotification`.

**Update**: Deno edge functions in this project use single-file pattern (no subfolders). The push utility code will be copied into each function (matching existing pattern in `send-daily-quote` and `send-wellness-nudge`). This is the established convention.

### 6. Database migration

- Add `last_streak_reminder` column to `profiles` (to prevent duplicate reminders in a day).
- Add `last_session_reminder` column to `circle_members` (to prevent duplicate session reminders).

### 7. Config updates

Add new functions to `supabase/config.toml`:
```toml
[functions.send-therapist-reply-push]
verify_jwt = false

[functions.send-streak-reminder]
verify_jwt = false

[functions.send-circle-session-reminder]
verify_jwt = false
```

### 8. Client-side integration

- After a therapist sends a message and the `message_notifications` row is inserted, call the `send-therapist-reply-push` edge function with `{ user_id, title, body, url }`.
- This happens in the therapist chat component where messages are sent.

### 9. pg_cron schedules (via migration)

```sql
-- Streak reminder: daily at 8 PM UTC
SELECT cron.schedule('streak-reminder', '0 20 * * *', ...);

-- Circle session reminder: daily at 7 AM UTC  
SELECT cron.schedule('circle-session-reminder', '0 7 * * *', ...);
```

## Files to Create/Modify

| File | Action |
|---|---|
| `supabase/functions/send-assessment-reminder/index.ts` | Rewrite with real push sending |
| `supabase/functions/send-therapist-reply-push/index.ts` | New -- sends push for therapist messages |
| `supabase/functions/send-streak-reminder/index.ts` | New -- daily streak-at-risk push |
| `supabase/functions/send-circle-session-reminder/index.ts` | New -- daily circle session push |
| `supabase/config.toml` | Add 3 new function configs |
| Database migration | Add `last_streak_reminder` to profiles, `last_session_reminder` to circle_members, pg_cron schedules |
| Therapist chat send flow | Call `send-therapist-reply-push` after message send |

