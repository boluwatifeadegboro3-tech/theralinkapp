# Plan

Three related changes.

## 1. Check-in "Putting something together for you" — always works + immediate Skip

`src/pages/CheckIn.tsx` (tailored step):
- Show a **Skip to suggestions** button immediately when the loader appears (remove the 5s delay/`planSlow` gate).
- Keep the 10s hard timeout as a safety net.
- Make Skip route into the same fallback path that already works: `PostCheckinSuggestion` (mood + tags), which renders without any network dependency. So the user is never stuck.
- Label updates: spinner copy "Putting something together for you…" + secondary line "This takes a few seconds. You can skip anytime."

`supabase/functions/build-support-path/index.ts` is already safe (returns deterministic `buildFallbackPlan` when `LOVABLE_API_KEY` missing or AI errors). No change there.

## 2. Therapist invite code system (currently missing)

Today onboarding step 3 asks for an "invite code" and calls an edge function `apply-therapist-invite-code` that does not exist, so the field silently does nothing. We'll build it.

**Database** (new migration):
- New table `public.therapist_invite_codes`:
  - `id uuid pk`, `therapist_user_id uuid not null`, `code text unique not null` (8-char alphanumeric), `created_at`, `revoked boolean default false`.
- One code auto-generated per therapist on first read (RPC `get_or_create_my_therapist_invite_code()` returns the therapist's code, creating it if missing).
- RPC `apply_therapist_invite_code(p_code text)` (security definer):
  - Looks up active code → therapist_user_id.
  - Inserts into `therapist_clients (therapist_user_id, client_user_id=auth.uid(), status='active', connected_at=now())` if not already linked.
- Standard GRANTs + RLS: only the owning therapist can SELECT their row; apply RPC callable by `authenticated`.

**Therapist UI**:
- In `src/pages/Therapist.tsx` and `AddClientDialog.tsx`, surface "Your invite code" with copy button and a short share link `https://theralinkapp.me/join?code=ABC12345`.
- Also expose in Settings under the therapist's account section.

**Client onboarding**:
- `src/pages/Onboarding.tsx` step 3: replace the no-op invoke with `supabase.rpc('apply_therapist_invite_code', { p_code: inviteCode })`. Show success/invalid toast. Keep field optional + Skip.
- New thin route `/join?code=XYZ` (or reuse existing `JoinTherapist`) that prefills the code into onboarding if user is signing up, or applies it directly if already logged in.

## 3. Edit "Add a Client → External Client" to send a real Theralink invitation

`src/components/therapist/AddClientDialog.tsx` (external tab):
- Change helper copy: "If you provide an email, we'll send them a Theralink invitation. When they sign up they'll be auto-connected to you."
- Keep email optional; if blank, behave like today (offline-only record).

`src/pages/Therapist.tsx → handleAddExternal`:
- After inserting the `external_clients` + `therapist_clients` rows, if `data.email` is present:
  1. Fetch (or create) the therapist's invite code via the new RPC.
  2. Call `send-transactional-email` with a new template `external-client-invite` passing `{ therapistName, inviteCode, signupUrl: https://theralinkapp.me/join?code=CODE }`.
  3. Mark `external_clients.invite_sent_at` (new nullable column).

**New email template** `supabase/functions/_shared/transactional-email-templates/external-client-invite.tsx`:
- Branded TheraLink invitation: "{therapistName} invited you to TheraLink", clear CTA "Accept invitation", shows the code as fallback. Register in `registry.ts`. Deploy edge functions after.

**Auto-connect on signup**:
- `/join?code=…` route stores the code in sessionStorage `theralink_pending_invite_code` and routes to signup.
- After signup completes (in `Onboarding.tsx` finalization or post-auth bootstrap), if `theralink_pending_invite_code` exists, call `apply_therapist_invite_code` and clear it.
- If the email matches an existing `external_clients` row for that therapist, the RPC also links `external_clients.linked_user_id` (new nullable column) so the therapist's existing notes/history merge into the now-real client.

## Technical notes

- All new tables include `GRANT` + RLS per project rules.
- Email sending goes through Lovable's transactional email infrastructure (no third-party).
- No changes to `src/integrations/supabase/{client,types}.ts` (auto-generated).
- Files touched: `CheckIn.tsx`, `AddClientDialog.tsx`, `Therapist.tsx`, `Onboarding.tsx`, new `JoinTherapist` route wiring, new migration, new template + registry update, deploy `send-transactional-email`.

## Out of scope

- Reworking onboarding step 3 copy beyond the fix.
- Therapist code rotation/expiry UI (codes are permanent until revoked; revoke UI can come later).
