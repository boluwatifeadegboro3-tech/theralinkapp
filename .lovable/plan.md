## Root causes

**Therapist applications don't reach admins.** The new onboarding wizard (`src/pages/TherapistOnboarding.tsx handleSubmit`) only writes to `profiles`. It never inserts a row in `therapist_applications`, so the Admin → Applications tab (which queries that table) is always empty. It also sets `discoverable_status = 'approved'` on the profile immediately, bypassing admin review entirely.

**Auth emails.** The domain `@theralinkapp.me` is verified. The auth-email-hook still runs the old direct-send pattern (`@lovable.dev/email-js`, no `enqueue_email`), so auth email templates behave inconsistently. It needs to be re-scaffolded onto the current queue pattern and redeployed.

## Changes

### 1. New therapist onboarding submits a real application
In `TherapistOnboarding.tsx handleSubmit`:

- After the profile update, upsert into `public.therapist_applications` (onConflict `user_id`) with `status = 'pending'` and the fields the admin review UI displays: `full_name` (from `name`), `professional_title`, `license_type` (mapped from `accreditation_body`), `license_number` (from `accreditation_number`), `years_experience`, `specialties` (from `focusAreas`), `bio` (from `publicBio`), `hourly_rate` (from `feeAmount`), `currency` (from `feeCurrency`), `phone`, plus `submitted_at = now()`.
- Change the profile update so submission does **not** self-approve: set `discoverable_status = 'pending'` and `discoverable = false`; leave `discoverable_submitted_at` in place. Approval flow in `TherapistApplicationsTab` already flips these on approve.
- After the insert, invoke `notify-admins-therapist-application` (non-blocking, error-logged) so admins get the email.
- Route the applicant to `/therapist-pending` on success instead of the local "done" screen, matching the existing pending flow the admin approval expects.

### 2. Restore auth emails (Confirm signup, Password reset, Invite, etc.)
- Re-scaffold auth email templates onto the current queue-based `auth-email-hook` (`scaffold_auth_email_templates` with `confirm_overwrite: true`).
- Re-apply Theralink brand styling (Forest Green primary `152 45% 38%`, `#ffffff` body, existing font stack) to the six templates in `_shared/email-templates/`.
- Deploy `auth-email-hook`.
- Confirm signup requires "Confirm email" enabled in Auth settings; that's a user-side toggle in Cloud → Emails → Auth settings — I'll surface an "Open Email settings" action after deploy.

## Verification
- Submit a new therapist application → row appears in `therapist_applications` with `status='pending'` → shows up in Admin → Applications → admin email queued in `email_send_log`.
- Trigger password reset from `/auth` → check `email_send_log` shows `template_name='recovery'` with `status='sent'`.
- Trigger signup with Confirm email enabled → `template_name='signup'` reaches the inbox.

## Out of scope
- No change to the client welcome email (already restored to the previous version last turn).
- No change to Admin approval logic — it already flips profile discoverable fields on approve.
