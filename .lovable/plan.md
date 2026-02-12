
# Daily Motivation as Push Notification Only

## What Changes

The daily quote edge function currently creates an **in-app notification** (stored in the `message_notifications` table) AND sends a **push notification**. You only want the push notification -- the motivational quote popping up on the user's device.

## Technical Change

**File**: `supabase/functions/send-daily-quote/index.ts`

- Remove the `message_notifications` insert block (lines 229-241) that saves a record to the notification section
- Remove the `continue` on notification error so the function always proceeds to send the push notification
- Keep all existing push notification logic unchanged (title, quote body, icon, etc.)
- Keep the `last_quote_notification` tracking so users don't get duplicate pushes in a day

This is a small change -- removing ~13 lines from the edge function, then redeploying it.
