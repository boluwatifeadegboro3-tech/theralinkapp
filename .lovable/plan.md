## Goal
Ship the four deferred items from the previous sprint:
1. Per-entry sharing toggle (client-controlled visibility to therapist)
2. Automatic data retention purge (cron)
3. New-device login alerts (email)
4. Rate-limiting on auth-adjacent edge functions

---

## 1. Per-entry sharing toggle

**DB migration**
- Add `is_shared_with_therapist boolean not null default false` to `journal_entries`, `reflections`, `check_ins`.
- Backfill: all existing rows stay `false` (private by default — clients opt in).
- Amend therapist-side SELECT RLS policies to require `is_shared_with_therapist = true` in addition to the existing connection check.

**UI**
- Lock/unlock icon on each entry card in Journal, Reflections, Check-ins lists.
- Toggle calls a tiny update on the row's `is_shared_with_therapist`.
- One-time banner on first visit: "Your past entries are private by default. Tap the lock to share specific entries with your therapist."
- `/profile/privacy` section explaining the model.

**Therapist side**
- No code change needed beyond RLS — therapist hooks will naturally only return shared rows.
- Add an empty-state line: "Client hasn't shared entries yet."

## 2. Automatic data retention purge

**New edge function** `enforce-retention` (cron daily 03:00 UTC):
- Find profiles with `last_active_at < now() - interval '24 months'` and not already soft-deleted → set `soft_deleted_at = now()`, send a final "Your account will be deleted in 30 days unless you sign in" email via Resend.
- Find profiles with `soft_deleted_at < now() - interval '30 days'` → call existing `cleanup_user_data` RPC + delete auth user.
- All actions logged to a new `retention_log` table for audit.

**DB**
- Add `soft_deleted_at timestamptz` to `profiles`.
- New `retention_log` table (user_id, action, occurred_at).
- Schedule via `pg_cron` + `pg_net` (insert tool, not migration).

**Privacy Policy** — update retention paragraph: "24 months inactive → soft delete with 30 day grace → permanent deletion."

## 3. New-device login email

**DB**
- New `known_devices` table: `user_id, device_hash, user_agent, ip_prefix, first_seen_at, last_seen_at`. RLS: owner-only.
- `device_hash` = sha256 of `user_agent + first two octets of IP`.

**Edge function** `send-new-device-alert`:
- Called on each successful sign-in from client (`AuthedShell` mount or auth state change).
- Receives user_agent, IP comes from request headers.
- If hash not in `known_devices` for that user → insert it + send Resend email: "New sign-in to your TheraLink account from <browser, approximate location>. If this wasn't you, change your password."
- Throttle: only one alert per device_hash ever.

**Client wiring**
- In `src/lib/auth.tsx`, on `SIGNED_IN` event, fire-and-forget call to the function. Never block sign-in on the result.

## 4. Rate limiting on auth-adjacent edge functions

Per project rule: backend rate-limiting primitives are not in place. Implement an ad-hoc limiter only on these high-risk endpoints, since the user explicitly approved.

**DB**
- `rate_limit` table: `key text, window_start timestamptz, count int, primary key (key, window_start)`.
- Cleanup: rows older than 1 hour purged in the same `enforce-retention` cron.

**Shared helper** `supabase/functions/_shared/rate-limit.ts`:
- `checkRateLimit(key, max, windowSeconds)` → throws 429 with `Retry-After`.
- Key = `${functionName}:${ipPrefix}`.

**Apply to:**
- `handle-email-unsubscribe` — 10/min per IP
- `self-delete-account` — 5/min per IP
- `send-test-reminder` — 5/min per IP
- `track-referral` — 10/min per IP
- Any function that does a public lookup by invite code (5/min per IP)

Disclose limits + ad-hoc nature on `/trust`.

---

## Trust page updates
Add three short lines:
- "Per-entry sharing — past journal, reflection, and check-in entries are private by default; clients opt in per-entry."
- "Inactive data retention — accounts inactive for 24 months are soft-deleted with a 30-day grace period before permanent deletion."
- "New-device sign-in alerts — every new device that signs in to your account triggers an email."

## Order of execution
1. Per-entry sharing (migration → RLS → UI toggle → banner)
2. Retention purge (migration → edge function → cron)
3. New-device alerts (migration → edge function → auth.tsx hook)
4. Rate-limit helper + apply to the 4 functions
5. Trust page additions

## Out of scope
- Reworking already-shared assessments/notes (those follow their own existing share rules).
- True E2E encryption (still deliberately not implemented — would break therapist + AI).
- ICO number, pen test, DPO appointment (human actions, already flagged).

Total: ~4 focused PRs.
