## 1. Fix "Could not accept / decline invitation" error

The screenshots show accept and decline both failing on `/invite/:token` for a legitimate pending invite from "Your therapist".

Root causes in the current flow:
- The invite came from a therapist whose `public_display_name` is empty (so the page shows "Your therapist") and who is not marked `is_verified_therapist`. `accept_client_invitation` returns `inviter_not_verified_therapist` and cancels the invite — surfaced to the user as a generic error.
- The generic "Something went wrong" toast hides the real reason, so users cannot recover.

Fixes:
- Update `accept_client_invitation` RPC: instead of requiring `is_verified_therapist`, require only that the inviter has the `therapist` role in `user_roles` (or is admin). This matches how the invite was allowed to be created in the first place.
- Keep the strict verified-therapist requirement only for public marketplace listing, not for accepting an invite the therapist explicitly sent.
- Update `decline_client_invitation` RPC to be resilient: wrap the follow-up `notifications` and `connection_history` inserts so a failure there does not roll back the decline.
- In `src/pages/Invitation.tsx`, surface the RPC `error` code in the toast (`inviter_not_verified_therapist`, `email_mismatch`, `expired`, etc.) with clear, human messages so the user knows what to do next.

## 2. Guarantee invitation emails are sent (existing or new users)

Audit and normalize every invitation path so an email always goes out, whether or not the recipient has a Theralink account.

- Therapist → client (`send-client-invitation`): already invokes `send-transactional-email`. Change email send from best-effort to required: if the send fails, return an error to the UI (and log to `email_send_log`) so the therapist knows to retry, instead of silently succeeding with no email.
- Client → therapist (`send-client-therapist-invite`): already sends `client-invites-therapist`. Same change — bubble email failures up.
- Session/booking request notifications (`send-connection-notification`, `send-session-request-notification` if present): verify each triggers an email through `send-transactional-email` for both sides. Add the email step where missing.
- After the code changes, redeploy the affected Edge Functions.
- Verify the Lovable email domain is active (`email_domain--check_email_domain_status`). Report status back to the user. If DNS is still verifying, note that emails will start flowing once verification completes.

## 3. Dedicated Notification Settings page

Currently `/notifications` "Notification settings" link points to `/profile#notifications`, which opens the full Profile/Settings page and just scrolls.

- Add a new route `/settings/notifications` rendering only the `NotificationSettings` component + `NudgeTimeCard`, wrapped in the standard client layout with a back button to `/notifications`.
- For therapists, route to `/therapist?tab=settings#notifications` (already correct) — no change.
- Update `src/pages/Notifications.tsx` so the client `settingsHref` becomes `/settings/notifications`.
- Any other "Notification settings" links found during implementation get updated to the same route.

## 4. Remove "Your profile" card from Settings

On `/settings`, the `ProfileSection` (email + nickname) is rendered alongside the collapsible settings sections, duplicating what's already on `/profile`.

- In `src/pages/Profile.tsx`, render `ProfileSection` only when `!isSettingsPage`. The Settings page keeps Location, Notifications, Theme, Language, Privacy, Security, etc.

## 5. Rename "AI Session Prep" → "Pre-Session Digest" everywhere

Standardize the feature name across UI, marketing copy, and code identifiers where user-visible.

User-visible strings to update:
- `src/pages/TherapistClient.tsx`: button label "Session Prep" → "Pre-Session Digest"; result heading "AI Session Prep" → "Pre-Session Digest"; toast/error copy.
- `src/pages/Therapist.tsx`: same toast/error copy.
- `src/components/therapist/SessionPrepPreview.tsx`, `SessionPrepTab.tsx`, `SessionPrepQuickAccess.tsx`, `HowItWorksSection.tsx`, `dashboard/HomeView.tsx`: replace "Session Preparation" / "Session Prep" headings and CTAs with "Pre-Session Digest".
- `src/components/tools/session-prep/SessionPrep.tsx` (client-facing): heading → "Pre-Session Digest".
- `src/components/tools/AllToolsHub.tsx` and `src/components/therapist/ClientsTab.tsx`: descriptive copy updated to "pre-session digest".
- `src/lib/therapistSubscription.ts`: plan bullet "Full analytics & AI session prep" → "Full analytics & pre-session digest".
- `src/pages/BecomeTherapist.tsx`, `ProblemSection.tsx`: marketing copy updated.
- Legal docs (`TherapistAgreement.tsx`, `DataProcessingAgreement.tsx`): keep legal phrasing but reference "pre-session digest (AI-assisted)" so the product name is consistent.

Internal identifiers (`session_prep` questionnaire value, component/file names, `sessionPrep` state variables, `SessionPrepTab` component name, test file) are left as-is to avoid churn — only user-facing text changes.

## Technical details

- Migration updates two SECURITY DEFINER functions: `accept_client_invitation`, `decline_client_invitation`. No schema changes.
- New route added in `src/App.tsx` for `/settings/notifications` with the shared client layout.
- Edge Function edits require redeploy of `send-client-invitation`, `send-client-therapist-invite`, and any connection-notification function touched.
- No new tables, no RLS changes, no new secrets.
