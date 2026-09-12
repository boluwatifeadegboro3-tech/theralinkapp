# Remaining work: deploy, verify, and harden

Most of the outstanding list is already built and verified in code. Four things remain.

## 1. Deploy the adaptive check-in question function

`generate-checkin-question` exists in the repo and is wired into `CheckInFlow.tsx:589`, but it has never been deployed to the live backend (no invocation logs). Deploy it so the AI-generated opening question actually runs for users.

- Deploy `generate-checkin-question` via `supabase--deploy_edge_functions`.
- Trigger a check-in in the live preview and confirm the opening question is AI-generated (not the fallback).
- Confirm the question changes across days and reflects the user's focus area.

## 2. Security: tighten the database surface

The linter reports 87 warnings. Most are expected (authenticated users calling app RPCs), but two need action:

- **`citext` extension in public schema** — `CREATE EXTENSION IF NOT EXISTS citext` was run without a schema, so it landed in `public`. Move it to the `extensions` schema with `ALTER EXTENSION citext SET SCHEMA extensions` and update any dependent column definitions if needed.
- **9 anon-executable SECURITY DEFINER functions** — Review each:
  - `get_discoverable_therapists`, `get_marketplace_therapists`, `get_therapist_reviews_public`, `get_therapist_ratings_aggregate` — intentional public marketplace reads. Keep anon EXECUTE but confirm none leaks private data.
  - `lookup_invite_token`, `lookup_client_therapist_invite`, `verify_client_invitation` — token-gated public lookups. Keep anon but confirm token validation is inside each function.
  - `account_exists_for_email` — used during signup to prevent duplicate accounts. Keep but confirm it only returns a boolean.
  - `record_signup_attribution` — writes attribution on signup. Move to authenticated-only or service-role-only if it doesn't need anon.
- For the 77 authenticated-executable SECURITY DEFINER functions: spot-check 3–4 that handle sensitive data (e.g. `get_client_profile_for_therapist`, `get_client_checkins_for_therapist`) to confirm they enforce relationship/ownership checks inside the function body, not just via the caller.

## 3. Verify everything feeds progress

The `ThemesCard` in Growth already derives themes from check-in tags, action completions, and tool entries. Confirm that:

- Tool entries (`user_tool_entries`) carry a theme tag (e.g. `anger`, `anxiety`) that ThemesCard picks up.
- Moment completions and focus-action completions are represented in the progress view.
- If gaps exist, write theme tags to `check_in_dimensions` or `user_tool_entries.entry_data` so the ThemesCard and journey data include them.

## 4. Live verification

After deploying and any fixes:

- **Evening ritual**: Save an evening ritual entry in the preview and confirm it persists (no "Could not save" toast) and appears in History under the Evening ritual tab.
- **Adaptive check-in**: Complete a check-in and confirm the opening question is AI-generated, the "What we heard" summary reflects what was entered, and the check-in saves to History.
- **Today's Focus time-band**: If the session spans a band change (morning → afternoon), confirm the focus actions refresh automatically.

## Not changing (confirmed working)

- Safeguarding Policy has a dedicated UK section; general content for everyone else.
- AI Transparency describes alerting without "switched off" language.
- "How do you feel now?" post-check-in step is removed; replaced with "Done for today. How did that feel?" feedback.
- Trust page claims (TOTP, sign-out-other-devices, 24-month retention) are backed by real implementations.
- Overlay queue prevents stacked pop-ups.
- First-day checklist has 4 steps and disappears when complete.
- Service worker update banner uses a generation counter so the same version doesn't reappear.
- Quick check-in draft persists via sessionStorage.
- Multiple therapist support and therapist title editing work.
- Client-to-therapist request/accept/chat flow passed live testing.
- Sharing on connection: all past check-ins become visible to the therapist. This matches the published policy text. Keeping as-is unless you want trends-only instead.
