## Goal
Send an email to every admin whenever a new therapist application is submitted, so they can review it promptly.

## Approach
Use the existing app email infrastructure (`send-transactional-email`) plus a new branded email template. A small server-side edge function fetches the list of admins and sends one email per admin (each admin = one expected recipient triggered by the same submission event, with a unique idempotency key per admin+application).

## Changes

### 1. New email template
File: `supabase/functions/_shared/transactional-email-templates/therapist-application-submitted.tsx`
- React Email component, white background, TheraLink Forest Green accents matching existing templates.
- Props: `applicantName`, `applicantEmail`, `submittedAt`, `reviewUrl` (deep-link to `/admin` therapist applications tab).
- Subject: `New therapist application: {applicantName}`.
- Register it in `_shared/transactional-email-templates/registry.ts` as `therapist-application-submitted`.

### 2. New edge function: `notify-admins-therapist-application`
File: `supabase/functions/notify-admins-therapist-application/index.ts`
- Accepts `{ applicationId }` from authenticated client.
- Uses service role to:
  - Look up the application (applicant user_id, submitted_at).
  - Look up applicant profile (nickname, email).
  - Query `user_roles` where `role = 'admin'`, join `profiles`/auth to get admin emails.
- For each admin, invoke `send-transactional-email` with:
  - `templateName: 'therapist-application-submitted'`
  - `recipientEmail: admin.email`
  - `idempotencyKey: \`therapist-app-${applicationId}-${admin.user_id}\``
  - `templateData: { applicantName, applicantEmail, submittedAt, reviewUrl }`
- Add to `supabase/config.toml` with `verify_jwt = false` (auth handled in code by decoding JWT) — consistent with other functions.

### 3. Wire up triggers
After the `therapist_applications` insert in both submission paths, fire-and-forget invoke the new function:
- `src/pages/TherapistSignup.tsx` (after line 298 insert)
- `src/components/therapist/TherapistApplicationForm.tsx` (after line 209 insert)

Both pass the inserted application's `id` (add `.select('id').single()` to the insert).

### 4. Deploy
Deploy `notify-admins-therapist-application` and `send-transactional-email` edge functions.

## Notes
- No DB schema changes required.
- No prerequisite setup needed — email domain and infra are already configured (`send-transactional-email`, `process-email-queue` already deployed).
- Failures in the notify call won't block application submission (wrapped in try/catch, logged only).
