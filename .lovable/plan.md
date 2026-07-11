# Fix pass: admin notify, brand spelling, emails, invite link, nav, request session

## 1. Admin not notified + "applicationId is required" error
`TherapistOnboarding.tsx` calls `notify-admins-therapist-application` with `{ userId }`, but the function requires `{ applicationId }`. That's the runtime 400 in image 2, and it's why admins never get notified from that path.

- After the `therapist_applications` insert, read back the `id` and invoke with `{ applicationId: inserted.id }` (mirror `TherapistSignup.tsx`).
- Also harden the edge function to accept `{ userId }` as a fallback: if only `userId` is provided, look up the latest application for that user before erroring. Prevents future regressions.

## 2. "Theralink" spelling everywhere
Normalize brand to exactly `Theralink` across:
- `src/**` (components, pages, i18n JSON, config, meta)
- `supabase/functions/**` (email templates, subjects, previews, footers)
- `index.html`, `public/manifest.json`, `public/llms.txt`, `public/robots.txt`, `README.md`

Case-insensitive scan for `theralink|TheraLink|THERALINK|Thera Link` and rewrite to `Theralink`, preserving `THERALINK` only inside logo mark components where it is intentionally uppercased for typography.

## 3. Rewrite therapist welcome, client welcome, therapist -> client invite emails
Replace the bodies of these registered templates with the exact copy the user provided (subjects, greeting, sections, CTAs):
- `supabase/functions/_shared/transactional-email-templates/` therapist welcome + client welcome (invoked from `send-welcome-email`).
- Therapist -> client invite template (`therapist-client-invite.tsx`), using `{{therapist_name}}` and `{{first_name}}`.

Keep the existing brand styling; only swap the content. Redeploy `send-welcome-email` and `send-transactional-email`.

## 4. "Open Your Therapist Console" from approval email leads nowhere
The approval email button links to `/therapist` but on that route the session gate re-resolves and lands the user on a blank state (image 1 shows an approved user seeing the "Application under review" fallback + error). Fix:
- `therapist-listing-approved` email button target: use the resolved therapist landing route (`/therapist`) with a `?from=approval` marker.
- On the therapist entry route, when `has therapist role AND discoverable_status = approved`, skip the `TherapistPending` fallback entirely and mount the console. The current guard order shows Pending while role/status hydrate.
- Ensure `TherapistApplicationsTab` approve path grants the `therapist` role via the existing RPC (not just profile flags) so first-login after approval passes the role check.

## 5. Back arrow always jumps to dashboard
The shared header back button calls `navigate('/dashboard')` (or role-equivalent) instead of `navigate(-1)`. Change it to:
- If `history.length > 1` and `document.referrer` is same-origin, `navigate(-1)`.
- Else fall back to the role home. Apply in the shared page header used across Therapist Pending, Invite Accept, Profile, Settings, etc.

## 6. Client post-signup shows only image 5 confetti and nothing else
The client welcome route renders the "You're in / Welcome to Theralink" toast overlay but the underlying page is empty because the redirect target (`/dashboard`) never mounts before the confetti overlay covers it. Fix:
- After signup, route new clients through the existing onboarding/questionnaire flow, then to `/dashboard`, instead of a standalone confetti page.
- Remove the standalone confetti-only screen; keep confetti as an overlay on the first dashboard visit only.

## 7. Remove content shown in image 6
Delete the "Know how your clients are doing between sessions" hard-sell block on the therapist welcome/landing screen. Keep only a short greeting and `Open my console` CTA, matching the calmer tone.

## 8. New connection request -> in-app notification + deep link
When a client sends a connection or session request:
- Insert a row in `notifications` for the therapist with `title: "New request from {clientName}"`, `body` including the client name and message preview, `route: /therapist?tab=requests&request={id}`.
- On click, the therapist lands on the Requests tab with the request pre-opened.
- In the Requests tab and Clients tab, split "New clients" (pending requests / not yet accepted) from "Connected clients" (accepted). Pending items show the client name, request time, and accept/decline actions; they never appear in the active clients count.

## 9. "Request session" button not working (screen recording)
Reproduce and fix the button on the client-facing therapist detail / session request screen. Expected: opens the session-request dialog, submits to `public_session_requests` (or `session_requests` when connected), fires `therapist-new-session-request` email + in-app notification, closes with success toast. Repair whichever step is failing (missing handler binding, RLS insert, or missing template data).

## 10. Therapist invite link "This invite can't be used" (image 8)
The invite email link goes to the accept page but the token lookup fails because the invitation record isn't being created (or is created with a different token than the emailed URL). Fix:
- In `InviteClientDialog` / therapist invite send path, insert a `client_invitations` row with a fresh token and pass that exact token into the email template's URL.
- Accept page reads token from query, calls the accept RPC, updates status to accepted, links `therapist_clients`, and routes the client to signup with the invite context preserved.
- Fix the button label truncation ("Open my therapist") -> "Open my therapist page".

## Verification
- Submit a therapist application from onboarding: no 400, admins receive in-app notification + email, application appears in admin list.
- Approve therapist from admin: email arrives, "Open Your Therapist Console" lands on the console (not Pending), discoverable in Find a Therapist.
- Client signup: proceeds through onboarding to dashboard, no blank confetti screen.
- Send client invite from therapist: emailed link opens the accept page and completes signup + connection.
- Send session request from a client: therapist gets in-app notification + email; click routes into Requests tab with the request opened.
- Back arrow from any subpage returns to the previous route.
- Grep for `TheraLink|THERALINK|theralink` (excluding logo component) returns no matches.
