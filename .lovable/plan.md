## Goal

Add a one-click admin action that sends the existing `therapist-discoverability-nudge` email to every therapist whose public listing is currently off. Each send is individually queued and idempotency-keyed, so it piggybacks on the existing transactional flow already used by the lifecycle cron.

## What gets built

### 1. New edge function: `send-discoverability-blast`
Located at `supabase/functions/send-discoverability-blast/index.ts`.

- Admin-only: validates the caller's JWT and confirms they have the `admin` role via `user_roles` (same pattern as `send-credential-notification`).
- Queries `profiles` for therapists with `intent_role = 'therapist'`, `discoverable = false`, and a non-null `email`.
- For each match, invokes `send-transactional-email` with:
  - `templateName: 'therapist-discoverability-nudge'`
  - `recipientEmail: profile.email`
  - `idempotencyKey: \`discoverability-blast-${profile.id}\`` (one-time key per therapist — re-running the button will NOT resend)
  - `templateData: { therapistFirstName: profile.nickname }`
- Updates `profiles.lifecycle_email_state` to mark `therapist-discoverability-nudge` as sent, keeping the lifecycle cron in sync (so the cron won't double-send later).
- Returns `{ ok, eligible, queued, skipped }` counts.

No new tables, no SQL migration needed. Uses the existing template and email queue.

### 2. Admin UI button
In the founder/admin moderation area (`src/pages/AdminModeration.tsx` or the founder dashboard — whichever the user already uses for admin actions), add a small card:

- Title: "Discoverability blast"
- Subtext: "Email every therapist whose public listing is off, prompting them to turn it on. Each therapist is emailed at most once."
- Button: "Send discoverability emails" with a confirm dialog showing the eligible count first (calls the function in `dry_run: true` mode to preview, then in real mode on confirm).
- Toast result with `queued` count.

### 3. Idempotency guarantee
The idempotency key `discoverability-blast-<therapist_id>` is unique per therapist. The transactional email pipeline already dedupes on idempotency keys, so re-clicking the button is safe — only newly-eligible therapists (recently turned discoverable off, or new signups) would receive it on a second run.

## What does NOT change
- The existing `therapist-discoverability-nudge` template (already brand-styled, already deployed).
- The `therapist-lifecycle-emails` cron (it continues to handle new signups after 3 days).
- No marketing infrastructure — this remains a single template, sent one recipient at a time, to people who took the implicit action of registering as a therapist without enabling their listing.

## Technical notes
- The edge function processes therapists sequentially (or in small batches of 10) with a tiny delay to stay under rate limits; the queue layer handles retries.
- Auth check pattern matches `send-credential-notification` (manual JWT decode + admin role lookup).
- CORS headers, generic 500 error messages, and `verify_jwt = false` config consistent with the rest of the codebase.
