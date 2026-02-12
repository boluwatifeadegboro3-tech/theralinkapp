

# Scheduled Wellness Push Notifications

## Overview

Add three daily push notification touchpoints that nudge users toward stabilization exercises at key moments of the day. Each notification taps through to a specific in-app flow.

## The Three Notifications

| Time | Name | Message | Tap Action | Default |
|------|------|---------|------------|---------|
| 8:00 AM | Morning Stabilization | "Before today gets loud -- take 60 seconds to stabilize." | Opens `/emergency-calm?start=breathing` | ON |
| 1:00 PM | Midday Reset | "Quick reset before the afternoon takes over." | Opens `/emergency-calm?start=breathing` | OFF |
| 9:30 PM | Night Spiral Intercept | "Before your thoughts start looping -- stabilize." | Opens `/emergency-calm?start=grounding` | ON |

## Changes Required

### 1. Database Migration

Add three new preference columns to `user_preferences`:

```text
morning_stabilization_enabled  (boolean, default TRUE)
midday_reset_enabled           (boolean, default FALSE)
night_intercept_enabled        (boolean, default TRUE)
```

### 2. New Edge Function: `send-wellness-nudge`

A single edge function that accepts a `type` parameter (`morning`, `midday`, or `night`) and:

- Queries users who have the corresponding preference enabled
- Looks up their `push_subscriptions`
- Sends a push notification with the correct title, body, emoji, and `url` payload (so tapping opens the right flow)
- Cleans up stale subscriptions (404/410)

No in-app notification records -- push only.

### 3. Three Cron Jobs (pg_cron)

```text
0 8 * * *   -> send-wellness-nudge with type=morning
0 13 * * *  -> send-wellness-nudge with type=midday
30 21 * * * -> send-wellness-nudge with type=night
```

### 4. Update Notification Settings UI

Replace the single "Daily Inspirational Quote" toggle with three new toggles in the settings page:

- "Morning Stabilization" -- with sunrise emoji and description
- "Midday Reset" -- marked as optional
- "Night Spiral Intercept" -- marked as most important

Keep the existing daily quote toggle as-is (it's a separate feature).

### 5. Service Worker

No changes needed -- `sw-push.js` already handles the `url` field from push payloads and navigates on click.

### 6. Config

Add `send-wellness-nudge` to `supabase/config.toml` with `verify_jwt = false`.

## Files Affected

- **New**: `supabase/functions/send-wellness-nudge/index.ts`
- **Modified**: `src/components/settings/NotificationSettings.tsx` (add 3 toggles)
- **Modified**: `supabase/config.toml` (add function config)
- **Database**: 1 migration (3 columns + 3 cron jobs)

