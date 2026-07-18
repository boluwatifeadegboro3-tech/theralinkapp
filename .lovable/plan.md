# Nudge unlisted therapists to complete their profile

## Who gets the email
Any user with the `therapist` or `verified_therapist` role whose profile is NOT appearing in Find a Therapist. The marketplace hides profiles with an empty `therapist_bio`, so target: therapist role + `therapist_bio` is null/empty. Today that is 7 therapists (out of 12).

## Flow
1. **Test send** — call the send function once with recipient `boluwatifeadegboro3@gmail.com` so you can review the exact email before the batch.
2. **Wait for your go-ahead** — the batch does NOT run automatically. After you confirm the test looks right, I trigger the batch to the 7 unlisted therapists.

## Email content (branded, plain, single CTA)
- Subject: "Your TheraLink profile isn't visible to clients yet"
- Body: warm one-paragraph nudge — clients searching Find a Therapist can't see them because their profile is incomplete (missing bio / specialties / rate), takes ~2 minutes, then a single button "Complete my profile" linking to `https://theralinkapp.me/therapist/profile` (or the current profile edit route).
- Standard TheraLink footer + unsubscribe (auto-appended).

## Technical details
- New app-email template `therapist-profile-nudge` in `supabase/functions/_shared/transactional-email-templates/` and register it in `registry.ts`.
- New admin-only edge function `send-therapist-profile-nudge` with two modes:
  - `{ mode: "test", to: "boluwatifeadegboro3@gmail.com" }` — sends one email using dummy name.
  - `{ mode: "batch" }` — queries therapists with role in (`therapist`,`verified_therapist`) AND (`therapist_bio` is null or empty), then invokes `send-transactional-email` per recipient with idempotency key `therapist-profile-nudge-<user_id>-<yyyymmdd>` so re-runs don't duplicate.
- Deploy both, then invoke the test mode from this chat. Report back the send log row. Await approval before batch.

## Out of scope
No schema changes, no marketplace logic changes, no recurring cron — one-off nudge.
