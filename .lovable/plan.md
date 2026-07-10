# Therapist Rebuild + Invitation System + Bug Fixes

This is a large multi-part rebuild. I'll ship it in **4 sequential phases** so each is reviewable and reversible. Confirm the plan (or request cuts) and I'll build Phase 1 first, verify with you, then move on.

---

## Phase 1 — Therapist Onboarding Rebuild (Section 1 + the two bugs at the end of your prompt)

**New single flow** at `/therapist/onboarding` with 4 named milestones:
1. Professional profile
2. Credential verification
3. Practice profile (bio, specialties, approach)
4. Final review & submit

**Architecture**
- New `TherapistOnboardingShell.tsx` (single mount, framer-motion 400ms opacity+scale+translateY transitions, persistent milestone header, autosave per step to `therapist_applications`).
- New step components under `src/components/therapist/onboarding/`: `Step1Profile`, `Step2Credentials`, `Step3Practice`, `Step4Review`, `SubmittedScreen`.
- Each step opens with a "Why we ask" panel using your trust copy.
- Custom loading/saving/upload/retry/error components — no browser defaults.
- Cormorant Garamond headings, Outfit body, existing token palette only (no hardcoded colors).

**Routing guard (fixes Bug 1 — dashboard flash + Bug: homepage flash)**
- New `TherapistRouteGate` component wrapping every therapist-role route.
- On auth resolve, it loads therapist state (`therapist_applications.status` + `profiles.therapist_onboarding_complete`) **before rendering any child**. Shows the branded splash until known.
- Decision tree runs **once, atomically**:
  - incomplete → `/therapist/onboarding/:step`
  - `pending` → `/therapist-pending`
  - `approved` → `/therapist`
  - `rejected` / `more_info` → dedicated status screens
- Remove all intermediate `navigate('/therapist')` calls inside onboarding steps — steps navigate directly to the next step.
- `AuthProvider` change: don't route on `onAuthStateChange` re-fires if the user is mid-onboarding; the gate re-evaluates instead.

**Bug 2 — confetti during onboarding**
- Grep `confetti|canvas-confetti|celebrate` across therapist onboarding + tour components and remove every trigger inside the onboarding flow (including `TherapistOnboardingTour` milestone celebrations and any `FirstClientGuide` fireworks). Confetti stays allowed only on post-approval dashboards.

**Deletion of legacy code (after new flow verified)**
- `TherapistIntake.tsx`, `TherapistSignup.tsx` (as onboarding), `TherapistWelcome.tsx` if unused, `TherapistApplicationForm.tsx`, and any onboarding routes that overlap. `BecomeTherapist.tsx` (public marketing) stays.

**Submission screen** — polished "Your application is with our clinical review team" screen with expected timeline, review steps, contact policy, notification method. Not a toast.

---

## Phase 2 — Invitation System Rebuild (Section 2)

**Schema migration** — new table `client_invitations` (rebuilds the current invite flow which is scattered across `therapist_invite_tokens` + `therapist_clients` pending rows):

```text
client_invitations:
  therapist_user_id, invited_email (lowercased),
  invited_user_id (nullable — filled if email matches an existing account at send),
  token (unique), status (pending|accepted|declined|expired|cancelled),
  message, expires_at (now()+14d), created_at, responded_at
Unique partial index: (therapist_user_id, invited_email) WHERE status='pending'
```
Full GRANTs + RLS: therapist sees own, invited user sees own (by email or user_id), service_role full.

**Send logic (edge function `send-client-invitation`)**
- Look up email in `auth.users` via admin client.
- Existing account → insert invitation + insert row in `notifications` for that user + send "You have a new therapist invitation" email.
- New account → insert invitation + send branded "You've been invited by {therapist}" email with `https://theralinkapp.me/invite/:token`.
- Duplicate pending → return `already_pending` (UI shows "already has a pending invitation" with Resend/Cancel).

**Client-side**
- New `/invitations` page + `PendingInvitationsCard` on client dashboard. Shows therapist photo/name/title/date/message + Accept / Decline.
- Never auto-connect. Accept → RPC `accept_client_invitation(token)` that (in one tx) inserts `therapist_clients` row with `status='active'`, sets invitation to `accepted`, deletes the pending notification, notifies therapist.
- Decline → RPC `decline_client_invitation(token)` — status update + notify therapist. No relationship created.

**Fix invalid-invite bug (2.10)**
- Rewrite `/invite/:token` page + `JoinTherapist.tsx`. Token is only marked `accepted` after the full acceptance RPC succeeds — not on page load, not on signup redirect.
- Signup flow stores `pendingInviteToken` in `sessionStorage` and re-hydrates it after the auth session lands, then auto-runs accept.
- Verify-only endpoint (`verify_client_invitation`) that returns therapist metadata without consuming the token.

**Fix onboarding invite step (2.11)**
- The Step "invite your first client" in new onboarding uses the same `send-client-invitation` function. Show real Pending/Sent/Accepted/Expired chip on the confirmation, allow resend after 24h, log failures to `analytics_events`, only render success after 200 response.

**Therapist client list split**
- `ClientsTab` gets two sections: **Pending invitations** (email, invited date, status, Resend, Cancel) and **Active clients** (only `status='active'` rows). Pending rows never appear in the active list or count towards caseload metrics.

**Notifications on events** — therapist toast on send + in-app notification rows on accept/decline; client email + in-app on receive.

---

## Phase 3 — Bug Fixes (Section 3)

**Bug 1 — Blank white screen on therapist → client dashboard**
- Investigate `TherapistClient.tsx` + `ClientDetailPanel`; likely a missing loading state or auth guard sending to a client-only route.
- Render the layout shell with cream background + skeletons immediately, fetch data, fade in. Add error boundary.

**Bug 2 — Notification settings link goes to Profile**
- Fix the link target in the notification bell dropdown to `/settings/notifications` (or the correct panel), add the route + panel if missing.

**Bug 3 — Therapist Settings audit** (extending existing `TherapistSettingsView.tsx`, keeping all current sections)
- Add: Account security (change password, 2FA via Supabase MFA), Notification preferences (per category: session requests, client activity, system updates), Quiet Mode (already partly present — keep), Discoverability (already present — keep), Data & privacy (download my data, delete account with typed "DELETE" confirmation calling `cleanup_user_data`), Connected integrations, Help & support, Sign out.

---

## Phase 4 — Walkthrough & QA

End-to-end test via Playwright + screenshots:
1. Therapist signup → onboarding step 1 → 2 → 3 → 4 → submitted screen (no dashboard flash, no confetti).
2. Approve therapist (via SQL). Land on dashboard.
3. Invite a new-email client → check email row/log → open link → signup → accept → therapist sees active client.
4. Invite an existing client → in-app notification → accept from `/invitations` → therapist sees active client.
5. Decline flow, duplicate-invite guard, expired token.
6. Client dashboard from therapist side loads (no white screen).
7. Notification-settings link opens settings, not profile.

---

## Scope note

This is roughly **3-5 build turns of work** (Phase 1 alone touches ~15 files + 1 migration; Phase 2 adds a migration, edge function rewrite, 2 RPCs, and ~10 files). I'll ship phase-by-phase and stop for your review after each so we don't merge a giant untested chunk.

**Ready to start Phase 1?** Reply "go" (or "go phase 1"). If you want a different order — e.g. fix the invite-link bug first because it's blocking users — say so and I'll reorder.