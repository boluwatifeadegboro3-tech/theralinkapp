## Goal
Help inactive-discoverability therapists turn on their public profile via (1) an in-app dashboard banner and (2) a one-time triggered nudge email. Send the first live nudge email to boluwatifeadegboro3@gmail.com as the test.

## 1. In-app discoverability banner (primary)
- New component `DiscoverabilityNudgeBanner.tsx` rendered on the therapist dashboard.
- Shows only if: user is a therapist AND `profiles.discoverable = false`.
- Copy: clinical, plain English — "Clients can't see you yet. Turn on discoverability to appear in the Find a Therapist directory."
- Two actions:
  - **"Turn on discoverability"** → flips `discoverable = true` and routes to Settings → Discoverability section so they can complete missing fields (bio, photo, focus areas).
  - **"Dismiss"** → stores `discoverability_banner_dismissed_at` in `profiles` (new column) so it doesn't reappear for 14 days.
- Forest Green styling, 0.75rem radius, matches Notion+Stripe minimal aesthetic.

## 2. Triggered 1:1 nudge email (secondary)
- New transactional email template `therapist-discoverability-nudge` (React Email, matches existing brand templates).
- Subject: "Clients can't find you yet on TheraLink".
- Body: one paragraph + single CTA button → Settings → Discoverability. No promo language, no list-style content.
- Extend `therapist-lifecycle-emails` cron to also send this template when:
  - Therapist account age ≥ 3 days
  - `discoverable = false`
  - `lifecycle_email_state['therapist-discoverability-nudge']` is not set
- Idempotent via the existing `lifecycle_email_state` JSON map → one nudge per therapist, ever.

## 3. Live test send to boluwatifeadegboro3@gmail.com
- After the template is registered and deployed, invoke `send-transactional-email` directly with `recipientEmail = boluwatifeadegboro3@gmail.com` and `idempotencyKey = discoverability-nudge-test-<timestamp>` so you receive the rendered email in your inbox.

## Technical notes
- Schema: add nullable `profiles.discoverability_banner_dismissed_at timestamptz` (migration).
- Template file: `supabase/functions/_shared/transactional-email-templates/therapist-discoverability-nudge.tsx` + registry entry.
- Deploy: `send-transactional-email` and `therapist-lifecycle-emails`.
- Existing cron for `therapist-lifecycle-emails` already runs — no new cron needed.
- Banner placed near the top of the therapist dashboard, above existing onboarding/how-it-works cards but below the header.

## Out of scope
- No bulk/marketing blast.
- No CSV export.
- No changes to the Find a Therapist search UX (already handled previously).
