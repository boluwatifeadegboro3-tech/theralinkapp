

# Fix AI Chat Intelligence and Add Re-engagement Emails

## Problem 1: AI Chatbot Not Intelligent

The main Thera support chat (`support-chat` edge function) has a **critical authentication bug** on line 199 -- it uses `getClaims()` which does not exist in supabase-js v2. This causes the function to crash on every single message, meaning users never get actual AI responses. Instead, they get generic error fallbacks, making the chatbot appear unintelligent and repetitive.

This is the same bug that was fixed in `spiral-chat` but was never fixed in the main `support-chat` function.

### Fix
**File: `supabase/functions/support-chat/index.ts`**

Replace the broken authentication:
```
// Line 199 - BROKEN:
const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);

// FIXED:
const { data: { user: authUser }, error: userError } = await supabaseAuth.auth.getUser();
const authenticatedUserId = authUser.id;
```

This single fix will unlock the full AI system -- the rich system prompt, user context fetching, mood trend analysis, adaptive conversation intelligence, and crisis detection will all start working properly.

---

## Problem 2: Re-engagement Email for Inactive Users

Send a warm, personalized email to users who haven't opened Theralink in 2+ days, encouraging them to come back.

### Database Changes
- Add `last_active_at` column to `profiles` table (timestamptz, defaults to `now()`)
- Add `last_reengagement_email` column to `profiles` table (timestamptz, nullable) to prevent sending duplicates

### Track User Activity
**New file: `supabase/functions/track-activity/index.ts`**
- A lightweight endpoint the frontend calls on app load to update `last_active_at`
- Updates `profiles.last_active_at = now()` for the authenticated user

**Frontend change: `src/App.tsx` or `src/lib/auth.tsx`**
- Call the `track-activity` function once when the user loads the app (on auth state change)

### Re-engagement Email Edge Function
**New file: `supabase/functions/send-reengagement-email/index.ts`**
- Queries profiles where `last_active_at < now() - interval '2 days'` AND `last_reengagement_email` is null or older than 7 days (to avoid spamming)
- Sends a warm, personalized email via Resend (API key already configured)
- Email content:
  - Subject: "We miss you, [name] -- Thera is here when you're ready"
  - Body: Warm message acknowledging they may be busy, a gentle reminder that Thera is available, and a link back to the app
  - Personalized with their name and last mood trend if available
- Updates `last_reengagement_email` after sending

### Schedule with Cron
- Set up a daily cron job (via `pg_cron` + `pg_net`) to invoke `send-reengagement-email` once per day

---

## Technical Details

### Files Modified
- `supabase/functions/support-chat/index.ts` -- Fix `getClaims()` to `getUser()` (auth bug causing all AI failures)

### Files Created
- `supabase/functions/track-activity/index.ts` -- Lightweight endpoint to record user activity
- `supabase/functions/send-reengagement-email/index.ts` -- Daily re-engagement email sender using Resend

### Frontend Changes
- `src/lib/auth.tsx` -- Add a single call to `track-activity` when user session is detected

### Database Changes
- Add `last_active_at` (timestamptz, default now()) to `profiles`
- Add `last_reengagement_email` (timestamptz, nullable) to `profiles`

### Cron Job (SQL insert, not migration)
- Schedule `send-reengagement-email` to run daily at 10:00 AM UTC via `pg_cron`
