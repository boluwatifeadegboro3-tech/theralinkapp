

# Plan: Enable Real Daily Push Notifications

Currently, the push notification system is scaffolded but non-functional. The VAPID key is a placeholder, the service worker doesn't handle push events, and the `send-daily-quote` edge function only creates in-app notifications without sending actual browser push notifications. This plan wires everything together.

---

## Step 1: Generate and Store VAPID Keys

VAPID (Voluntary Application Server Identification) keys are required for browser push notifications. A key pair needs to be generated and stored:

- **VAPID_PUBLIC_KEY**: Stored as a secret AND hardcoded in the frontend `usePushNotifications.ts` hook (public keys are safe to expose)
- **VAPID_PRIVATE_KEY**: Stored as a secret, used only in edge functions
- **VAPID_SUBJECT**: A `mailto:` contact address, stored as a secret

I will generate the key pair using a one-time edge function, then store both keys as secrets and update the frontend.

### New secret needed:
- `VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`  
- `VAPID_SUBJECT` (e.g. `mailto:support@theralinkapp.lovable.app`)

---

## Step 2: Add Push Event Handler to Service Worker

The VitePWA-generated service worker doesn't handle `push` events. We need a custom service worker snippet that:
- Listens for `push` events
- Extracts the notification title, body, and icon from the payload
- Displays the notification via `self.registration.showNotification()`
- Handles `notificationclick` to open the app

This is done by adding a `sw.js` file in `public/` and configuring VitePWA to import it.

### Files to modify:
- **vite.config.ts**: Add `importScripts` to VitePWA workbox config to include the custom SW
- **public/sw-push.js** (new): Custom push event handler

---

## Step 3: Fix `usePushNotifications` Hook

Replace the placeholder VAPID public key with the real one:

### File: `src/hooks/usePushNotifications.ts`
- Replace `'BLBx-hf5h...'` with the actual VAPID public key
- Add `urlBase64ToUint8Array` helper for proper key encoding

---

## Step 4: Update `send-daily-quote` to Send Real Push Notifications

Add actual Web Push API calls to the existing edge function. After creating the in-app notification, it will:
1. Fetch the user's `push_subscriptions`
2. For each subscription, construct and send a Web Push request using VAPID authentication
3. Handle expired/invalid subscriptions (remove from DB on 404/410 responses)

### File: `supabase/functions/send-daily-quote/index.ts`
- Add Web Push sending logic using the `web-push` pattern (JWT signing with VAPID keys)
- Send the quote text as the notification body
- Clean up stale subscriptions

---

## Step 5: Set Up Cron Schedule

The `send-daily-quote` function needs to run on a daily schedule. This will be configured via a cron job that calls the function once per day (e.g., 8:00 AM UTC).

```sql
SELECT cron.schedule(
  'send-daily-quotes',
  '0 8 * * *',
  $$ SELECT net.http_post(...) $$
);
```

---

## Summary of Changes

| Area | File | Action |
|------|------|--------|
| Service Worker | `public/sw-push.js` | Create - push event handler |
| Vite Config | `vite.config.ts` | Modify - import custom SW |
| Frontend Hook | `src/hooks/usePushNotifications.ts` | Modify - real VAPID key |
| Edge Function | `supabase/functions/send-daily-quote/index.ts` | Modify - add Web Push sending |
| Secrets | VAPID keys | Add 3 new secrets |
| Database | Cron job | Schedule daily execution |

