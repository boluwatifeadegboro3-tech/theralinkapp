# Fixes & polish pass

## 1. App (transactional) emails working
- Verify `email_domain--setup_email_infra` state and `send-transactional-email` deployment.
- Audit `_shared/transactional-email-templates/registry.ts` — ensure every template file (welcome, session-request, session-request-declined, therapist-stuck-checkin, admin-therapist-application, etc.) is imported and registered.
- Confirm every call site uses `supabase.functions.invoke('send-transactional-email', { body: { templateName, recipientEmail, idempotencyKey, templateData } })` with a name that exists in the registry.
- Redeploy `send-transactional-email`, `handle-email-unsubscribe`, `handle-email-suppression`, `process-email-queue`.
- Sanity-check `email_send_log` after a test trigger; any `failed`/`dlq` rows drive fixes.

## 2. Discoverability on by default for approved therapists
- `TherapistApplicationsTab` approve action: also set `profiles.discoverable = true` (currently only sets `discoverable_status='approved'`).
- Migration: for existing approved therapists (`discoverable_status='approved'` AND `discoverable=false`), set `discoverable=true`.
- Keep the Settings toggle so therapists can opt out.

## 3. Therapist console single-click open
- `TherapistConsoleBanner` "Open your console" currently `navigate('/therapist')`. Investigate why it needs multiple clicks — likely a role-gated redirect loop (`ProtectedRoute` waits for `isRoleLoading`, redirects to `/dashboard`, banner clicked again lands on the now-hydrated console).
- Fix: gate the banner render on `!isRoleLoading && hasTherapistRole`; navigate to the resolved therapist landing route (`/therapist/dashboard` or whatever the console index resolves to) directly, not through a role-guessing redirect.

## 4. Pending vs active clients
- Clients invited via `client_invitations` but not yet accepted should appear in the therapist Clients view under a "Pending" section/tab, not mixed into active clients.
- Update the Clients list query to union `therapist_clients` (active) with pending `client_invitations` (status `pending`, not expired), tag each row with `status: 'active' | 'pending'`.
- Add a "Pending" filter chip/tab; pending rows show invited email, sent date, resend + revoke actions; no messaging/notes actions until accepted.

## 5. Therapist invite link from therapist dashboard
- Reproduce the broken invite link on the therapist dashboard (likely `InviteClientDialog` copy/send button).
- Fix the generated URL (must be full origin + `/invite/:token` or the correct accept route), ensure `client_invitations` row is created, and confirm the send-transactional-email `client-invitation` template fires.

## 6. "Add to home screen" prompt layout
- The install banner (third image) is fine visually but overlaps other UI and appears at bad moments.
- Constrain it to a bottom-sheet slot with safe-area padding, only show once per session, dismissable, and never render on top of modals/toasts. Ensure it shows on first Theralink open (iOS Safari standalone detection) and stays out of the way after dismiss.

## 7. Global dash purge + tone rewrite
- Run `scripts/rewrite-dashes.mjs` across `src/**` and `supabase/functions/**` (JSON + TS/TSX string literals + JSX text).
- Manually rewrite the sentences the script can't gracefully split (landing hero, onboarding copy, empty states, email templates, notification strings, error toasts) using the user's examples as the tone reference — calm, warm, conversational, no stylistic dashes.
- Re-run `scripts/no-dashes.mjs` until it exits clean; wire it into the checks so regressions get caught.
- Explicit sweep list: landing pages, dashboard cards/banners, onboarding wizard, therapist console, journal/reflect prompts, notifications, all email templates (`_shared/email-templates/*` and `_shared/transactional-email-templates/*`), empty states, error/toast messages, marketing copy in `src/config/landing.ts`.

## 8. Split Settings from Profile
- Audit `Settings` and `Profile` pages, list overlapping sections.
- Profile keeps: identity (name, nickname, avatar, bio, pronouns, timezone, language), account basics (email, password change, sign out).
- Settings keeps: preferences (notifications, discoverability for therapists, appearance, focus areas, privacy, data controls, connected accounts, subscription/billing for therapists).
- Remove duplicated blocks from whichever page they don't belong on; update in-app links so each destination is unique.

## Verification
- Trigger one app email end-to-end; `email_send_log` shows `status=sent`.
- Approve a test therapist application → their row has `discoverable=true` and they appear in `/find-therapist`.
- Click "Open your console" once from a therapist account → lands on the console with no bounce.
- Send a client invite → invite appears under Pending; after acceptance it moves to Active.
- Send invite from therapist dashboard → link opens the accept page correctly.
- `node scripts/no-dashes.mjs` exits 0.
- Settings and Profile pages show no duplicated sections.

## Technical notes
- Email registry drift is the most likely reason app emails silently fail — always redeploy after registry edits.
- Discoverability default flip needs both the approve action change AND a one-shot backfill migration.
- Dash rewrite must skip auto-generated files (`src/integrations/supabase/types.ts`) — the existing script already excludes them.
- Do not rename `auth-email-hook` or `send-transactional-email`.
