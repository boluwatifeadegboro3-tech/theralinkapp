# RLS / API permissions re-audit

Produced for the master punch list's priority 202 ("platform-wide RLS/API-permissions
re-audit — one dedicated pass, not incremental").

**What this is and isn't.** Like `PERFORMANCE_AUDIT.md` before it, this sandbox has no
Supabase service-role key, DB connection string, or dashboard access, so there is no way
to run a live query as another user and literally prove a bypass, run `EXPLAIN`, or
confirm anything about data that currently exists in a real database. This is a **static**
audit: reading every migration's SQL (`supabase/migrations/*.sql`, 438 files as of the
start of this pass, now 442 with this PR's 4 new ones) and every call site in
`src/**`/`supabase/functions/**`, and reasoning about what the code says. Four classes of
genuine, clear-cut privilege-escalation gaps were found and fixed directly (§4); several
further patterns were reviewed and are flagged for a human with live-DB access, not
changed, because this sandbox could not fully verify them one way or the other.
**Per the standing instruction on this session, nothing below is claimed as "verified to
block unauthorized access"** — there is no pgTAP suite or any other live-Postgres test
harness anywhere in this repository (confirmed: no `*.sql` test files, nothing under any
`test`-named directory touching RLS), and this sandbox has no way to create one that
actually executes against Postgres. Every fix below is instead justified by: (a) reading
its exact current SQL, (b) confirming via `grep` across `src/**` and
`supabase/functions/**` that no legitimate call site relies on the unsafe behavior being
removed, and (c) `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (534 tests, 81 files,
all passing), and `npm run build`, none of which exercise a `.sql` file's logic but all of
which confirm the rest of the app still typechecks, lints, builds, and passes its existing
suite with these migrations added. A migration file alone is not run by any of those
checks — that is expected and is exactly the kind of thing this document says plainly
rather than overstating.

`supabase/migrations/20251226230732_be35066f-4c84-4d64-baa2-4ceb70d8e2dc.sql` defines
`public.has_role()` (`STABLE SQL SECURITY DEFINER`), read first as instructed — it is the
single primitive nearly every elevated-access policy in this schema calls, and (as
discussed in §4) it is deliberately callable by any authenticated user with an arbitrary
`_user_id` argument, because RLS policies invoke it as `has_role(auth.uid(), '<role>')` and
the querying role (`authenticated`) needs `EXECUTE` on it for that to work at all for an
ordinary signed-in user's own queries. That design choice — a broad, inherent "is user X
in role Y" oracle as the necessary foundation of the whole RLS system — is treated as
accepted and out of scope below, and is the baseline this document measures narrower,
avoidable oracles against in §4.

## 1. Every table with personal/sensitive data has RLS enabled

**Method correction to `DATABASE_DEPENDENCY_MAP.md` first:** that document's own table
inventory (128 tables) was built by grepping for `CREATE TABLE (IF NOT EXISTS )?public\.`,
which misses any migration that wrote a bare `CREATE TABLE name (...)` relying on the
default `search_path` instead of qualifying the schema explicitly. Redoing the grep without
requiring the `public.` prefix finds **143** tables ever created. One of those 15 extra
names versus the dependency map's 128 is simply newer than that document
(`user_library_guide_state`, added by `20261105050000_user_library_guide_state.sql` after
`DATABASE_DEPENDENCY_MAP.md` was written — not a method gap). The other **14** are
invisible to that document's method specifically because they were created with a bare
`CREATE TABLE name (...)` instead of `CREATE TABLE public.name (...)`:
`accountability_partners`, `achievements`, `ai_insights`, `circle_session_notes`,
`encouragement_messages`, `org_invite_codes`, `organization_licenses`,
`organization_members`, `organizations`, `progress_cards`, `push_subscriptions`,
`therapist_assignments`, `user_achievements`, and — most consequentially for this
audit specifically — **`therapist_clients`** itself
(`supabase/migrations/20260123002644_d4ddd9bf-2219-44f4-a94b-275f5f44abc2.sql`, line 4:
`CREATE TABLE therapist_clients (`), the central accepted-connection table this whole audit
and AGENTS.md's own standing rules repeatedly reference. This is worth flagging on its own:
a table-inventory method that silently drops the single most security-critical table in
the schema because of a schema-prefix formatting quirk is a real blind spot for any future
audit that trusts that document's table list at face value, this one included until the
regex was corrected.

With that correction, cross-referencing all 143 `CREATE TABLE` statements against all
`ALTER TABLE ... ENABLE ROW LEVEL SECURITY` statements (same comm-of-two-sorted-lists
method `DATABASE_DEPENDENCY_MAP.md` used, just against the corrected table list) finds
**zero tables with no RLS-enable statement anywhere in history.** Every one of the 143 has
a matching `ENABLE ROW LEVEL SECURITY`. `tracks`, `modules` (published rows only),
`circles`, `resources`, `agenda_templates`, `track_tools`, `achievements`,
`weekly_challenges`, `feature_flags`, and `life_experience_categories` have
`USING (true)`-style public-read policies — reviewed individually and judged genuinely
non-sensitive reference/catalogue data (track names, module content gated on
`status = 'published'`, support-circle *listings* as opposed to circle *membership*,
the crisis-resource directory, a taxonomy table), consistent with the task's own
"a static reference table not having RLS is fine" guidance — these are not findings.

## 2. Policies that should scope by ownership/role actually do

Reconstructed the **current** (not historical) state of every `CREATE POLICY` by replaying
all 438 original migrations in chronological order, applying each `DROP POLICY` and
`CREATE POLICY` in sequence (a policy dropped and never recreated is gone; a policy
recreated under the same name keeps only its latest definition) — 376 policies currently
live across 144 named relations: 142 real tables with at least one live policy, plus
`storage.objects` (24 policies, reviewed in this section too — see below) and
`realtime.messages` (1 policy). Not every one of the 143 tables from §1 has its own policy
— some rely entirely on being referenced from inside another table's policy (e.g. via an
`EXISTS` subquery) rather than carrying one directly. This matters because a large
fraction of raw `grep -rn "USING (true)"` hits across history
**are already-superseded intermediate states**, not live bugs — e.g. `circle_members`'s
original `FOR SELECT USING (TRUE)` (same migration as `has_role()`, 20251226230732) was
tightened in `20260105151058_...sql`, `20260119135220_...sql`, and further scoped to
assigned-moderator/assigned-therapist in `20260123123222_...sql`; `therapist_reviews`'
original `USING (true)` SELECT policy (20260123174831) was replaced in
`20260612223029_db7ffaf0-...sql` with `auth.uid() = reviewer_user_id OR auth.uid() =
therapist_user_id OR has_role(admin)`, with public marketplace listings now served only
through the reviewer-identity-stripped `get_therapist_reviews_public()`/
`get_therapist_ratings_aggregate()` RPCs; `therapist_invite_tokens`' original
world-readable-to-authenticated SELECT policy (20260327045224, 20260407192927) was dropped
in `20260407192945_...sql` in favor of the token-secrecy-based `lookup_invite_token()` RPC.
All three were checked by hand against their full history precisely because they looked
alarming in a raw grep, and all three turned out to be dead history, already fixed by this
session's own prior work before this task began — reported here as "checked, not a live
finding" rather than silently skipped, since a reader doing the same raw grep would
otherwise reasonably wonder why they aren't in this report.

Of the 376 *live* policies, every `FOR ALL` policy found ties **both** the row being read
and the row being written to the same ownership/role condition (`auth.uid() = user_id`,
`has_role(auth.uid(), 'admin')`, or an `EXISTS`-based connection/org-membership check) — for
plain user-owned tables (`check_ins`, `user_tool_entries`, `captured_moments`,
`skill_practice_log`, `reflections`, `push_subscriptions`, etc.) this is equivalent to four
separate per-command policies, not a gap, since there is no case among them where INSERT
should legitimately be allowed somewhere UPDATE/DELETE should not. The one place a `FOR
ALL`/single-INSERT policy's scoping genuinely needed to differ by operation —
`therapist_clients`, where a therapist-side insert must never be allowed to set
`status = 'active'` the way an update might legitimately need to — is exactly the bug fixed
in §4. No `USING (true)` or `auth.uid() IS NOT NULL`-only policy was found on any table
holding personal data in its *current* state (the historical hits, checked individually,
are the three already-fixed cases above plus several more on genuinely-public reference
tables, §1).

## 3. Therapist-to-client access always goes through a real connection check

Every policy whose `USING`/`WITH CHECK` mentions `has_role(auth.uid(), 'therapist')` was
grepped for across the reconstructed current-state policy set. **Exactly one** live policy
matches `'therapist'` role-checking without an accompanying `therapist_clients`/
`EXISTS`-based join: `"Therapists can create client invitations"` on `therapist_clients`
itself — which is the table that *defines* what counts as a connection, so there is nothing
else for it to join against. That policy's own check turned out to be the single largest
finding of this pass (§4.1): it let a therapist self-insert a row with `status = 'active'`
for any `client_user_id`, with no counterpart, no consent, and no intake — a complete
bypass of AGENTS.md's "connection requests are created only via
`submit_client_request_with_intake`...cannot be accepted without an attached intake"
rule, since that rule only constrains the `client_requests → accept` path, and this INSERT
policy was a second, unconstrained front door directly into `therapist_clients`. Every
*other* therapist-facing policy in the schema instead checks `auth.uid() = therapist_id`
plus the custom `therapist_can_view_client(auth.uid(), user_id)` helper (itself gated on
`status = 'active'` in `public.therapist_clients`, confirmed by reading its body — see §4.2
for the one gap found in that helper, not in how policies call it) or an inline `EXISTS
(SELECT 1 FROM therapist_clients WHERE ... AND status = 'active')`, consistently, across
`check_ins`, `user_track_progress`, `clinical_assessments`, `therapist_quick_notes`,
`therapist_client_messages`, `therapist_client_video_sessions`, `ai_insights`, and
`therapist_assignments`. No instance was found of a therapist policy trusting the
`'therapist'` role alone with no connection check at all, other than the one just described
— which is precisely why it stood out so clearly as the thing to fix rather than flag.

## 4. `SECURITY DEFINER` functions — the real privilege-escalation surface

Catalogued all 142 currently-live `SECURITY DEFINER` functions (of ~159 function names ever
defined) and specifically hunted for the anti-pattern the task named: a function taking a
`user_id`/`client_id`/`therapist_id` parameter *from the caller* without deriving the
caller's own identity from `auth.uid()` internally. Four concrete instances were found and
fixed; two more lower-severity instances in the same family were reviewed and are flagged,
not changed, below.

### 4.1 Fixed — `therapist_clients` self-activation INSERT policy

Covered in §3 above. Fixed in
`supabase/migrations/20261105080000_fix_therapist_clients_self_activation_gap.sql` by
adding `AND status = 'pending'` to the policy's `WITH CHECK`, mirroring the client-side
`"Clients can request connection to therapists"` policy's own `status = 'pending'`
restriction, so a therapist-initiated INSERT can never directly create an `'active'` row.
Confirmed via `grep` across `src/**` and `supabase/functions/**` that **no** current
frontend file or edge function ever calls `.from('therapist_clients').insert(...)` at all —
every legitimate row is created server-side by `on_client_request_response()` (trigger,
fires only on `client_requests.status → 'accepted'`, which itself requires an attached
intake per the `submit_client_request_with_intake` rule — see
`20261021030000_intake_gated_connection_requests.sql`), `accept_client_invitation()`, or
`accept_client_therapist_invite()` (both token-based, with their own independent
authorization), so narrowing this policy changes no real behavior for the app as it exists
today.

### 4.2 Fixed — four client-data RPCs missing their own caller check

`get_client_checkins_for_therapist`, `get_client_checkins_since_last_session`,
`get_client_assessments_for_therapist`, and `get_client_risk_flags_for_therapist`
(originally `supabase/migrations/20260127200151_...sql` and
`20260127201257_...sql`, the checkins one last redefined in `20260512032132_...sql`) each
take `p_therapist_id`/`p_client_id` as plain arguments and verify only that *some* active
`therapist_clients` row exists for that pair — **never that `auth.uid() = p_therapist_id`**.
Because `SECURITY DEFINER` bypasses RLS entirely, these functions' own logic is 100% of the
authorization for this data, and it was incomplete: any authenticated user who could learn
a valid (therapist, client) active pair — not necessarily their own relationship, and
without needing the `'therapist'` role at all — could call any of these four directly via
`supabase.rpc(...)` and read that client's mood/stress/sleep/energy/reflection-text
check-ins, PHQ-9/GAD-7/WHO-5 assessment scores and severity, or crisis risk-flag reasons.
The exact same `auth.uid() = p_therapist_id` guard *was* correctly added to these
functions' newer siblings — `get_client_checkins_for_therapist_batch`,
`get_client_risk_flags_for_therapist_batch`, `get_client_profiles_for_therapist_batch`
(all three in `20260915190848_batch_client_summary_rpcs.sql`), and
`get_client_profile_for_therapist`/`get_client_tool_usage_for_therapist`
(`20260912111402_...sql`, `20261104030000_...sql`) — but was never backported to these four
original January functions, which remain the ones the live therapist console actually calls
(`src/components/therapist/ClientDetailOverview.tsx`, `SessionSnapshotStrip.tsx`,
`ClientDetailSheet.tsx`, `dashboard/HomeView.tsx`, `src/pages/Therapist.tsx` — confirmed by
grep, this is not dead code). Fixed in
`supabase/migrations/20261105100000_fix_client_rpcs_missing_auth_uid_check.sql` by adding
the identical guard already proven correct on the batch siblings, as the first statement in
each function body, changing nothing else about their relationship check, audit logging, or
result shape.

### 4.3 Fixed — two cross-user "oracle" helper functions

`therapist_can_view_client(therapist_uuid, client_uuid)` (`20260123002644_...sql`) and
`moderator_can_view_profile(_moderator_id, _profile_id)` (`20260105154219_...sql`, last
redefined `20260414173416_...sql`) are both `SECURITY DEFINER`, both granted `EXECUTE` to
`authenticated` (`20260830081119_...sql`), and both are used in every real policy call site
**only** as `..._can_view_...(auth.uid(), <column>)` (confirmed by grepping every call site
of each across `supabase/migrations/*.sql`) — but neither function enforced that the first
argument actually *is* the caller. Confirmed via grep that neither is ever invoked directly
as an RPC from `src/**` or `supabase/functions/**` (only the generated types file
references their names) — so in practice, before this fix, any authenticated user could
call `supabase.rpc('therapist_can_view_client', { therapist_uuid: <anyone>, client_uuid:
<anyone> })` or the moderator equivalent and get back a true/false answer about whether two
*other* people are in an active therapist-client or circle-moderator relationship — a
boolean oracle disclosing therapy/support-circle relationships between arbitrary third
parties, which is itself mental-health-adjacent information neither party consented to
reveal to the caller. Fixed in
`supabase/migrations/20261105090000_fix_caller_supplied_id_oracle_functions.sql` by adding
`auth.uid() = therapist_uuid` (resp. `_moderator_id = auth.uid()`) as a precondition inside
each function. Every real call site already passes `auth.uid()` as that argument, so this
changes nothing for legitimate use and only removes the ability to ask the question about
someone else's relationship.

### 4.4 Fixed — `convert_external_to_internal` self-assertion gap

`convert_external_to_internal(p_external_client_id, p_user_id)`
(`20260414175403_76ddf2e4-...sql`) authorizes its client-initiated path with `auth.uid() =
p_user_id` — but `p_user_id` is caller-supplied, so any authenticated user could pass their
own id as `p_user_id` paired with *any* therapist's `external_client_id` (not one ever meant
for them) and the check would pass trivially, reassigning that placeholder client's
`therapist_clients` connection to the caller's own account and deleting the real
`external_clients` row. Confirmed via grep that no current frontend file or edge function
calls this RPC (it is presently unused, like `PERFORMANCE_AUDIT.md`'s `useActivityFeed.ts`
finding — a real bug, currently inert, not exercised by the app's own UI today), but it
remained in the "known good, don't lock down" allow-list in
`20260829152614_0c7cea46-...sql` and so its `EXECUTE` grant was never revoked, meaning
anyone could still call it directly. Fixed in
`supabase/migrations/20261105110000_fix_convert_external_to_internal_self_assert.sql` by
requiring the client-initiated path to additionally match the caller's own `auth.users`
email against the `external_clients.email` this specific placeholder was recorded under —
the same email-match check `accept_client_invitation()` already uses for the structurally
identical "is this invite actually for me" question. The therapist-initiated path is
unchanged.

### 4.5 Flagged for human review, not changed

- **`is_org_admin(check_org_id, check_user_id)`** and **`can_view_profile_email(_viewer_id,
  _profile_id)`** have the identical "caller-supplied first argument, no internal
  `auth.uid()` check" shape as §4.3's two fixes, and are both directly reachable (the former
  confirmed called from `supabase/functions/delete-organization/index.ts` with a
  server-verified `user.id`, which is safe; the latter not found called directly from any
  app code). Deliberately **not** fixed the same way: unlike therapist/circle-moderator
  relationships, "is user X an admin of org Y" and "can viewer X see profile Y's email" are
  structurally the same kind of role-membership fact `has_role()` itself exposes by design
  (§0), not mental-health-adjacent relationship data between two uninvolved third parties.
  Tightening these two while leaving `has_role()` itself untouched would be an inconsistent
  half-measure; tightening all three together is a bigger architectural change (every RLS
  policy that calls `has_role(auth.uid(), ...)` needs `authenticated` to retain `EXECUTE`)
  than this conservative pass should make unilaterally. Flagged for a human to decide whether
  org-admin-status and email-visibility are worth a narrower, *consistent* policy across all
  of `has_role`/`is_org_admin`/`can_view_profile_email`, rather than patched one at a time.
- **`get_therapist_client_count(p_therapist_id)`** (`20260414175403_...sql`) and
  **`therapist_has_client_capacity`**'s already-revoked-from-`authenticated` history aside
  (confirmed current state: `REVOKE EXECUTE ... FROM authenticated` in
  `20260929010227_...sql` — already safe, not a finding) — `get_therapist_client_count` has
  no caller check at all and is still called with a server-verified id from
  `supabase/functions/check-therapist-subscription/index.ts`, but would also answer a direct
  RPC call for any `p_therapist_id` with a bare integer client count. Low severity (a count,
  not patient data; could plausibly be intentional as a future marketplace "accepting new
  clients" signal) — flagged rather than fixed, since this document can't confirm from static
  analysis alone whether some business intent wants this cross-user-readable.
- **`check_org_seat_availability(p_organization_id)`** (`20260407002421_...sql`) checks only
  `auth.uid() IS NOT NULL`, not organization membership, before returning an org's
  `seat_count`/`used_seats`. Discloses enterprise license-size business data (not client
  health data) to any signed-in user who knows/guesses an `organization_id` UUID. Flagged,
  not fixed — no current call site was found in `src/**`/`supabase/functions/**` either, so
  fixing blind risks guessing wrong about an intended future caller's exact authorization
  shape; a human who knows the enterprise-admin flow's intended design should add the
  equivalent `is_org_admin` check this function's siblings already use.
- **`is_client_billing_locked(p_therapist_client_id)`** (`20260609045158_...sql`) has no
  caller check, but only returns a boolean about a specific, already-opaque
  `therapist_clients` row id (not discoverable by guessing) and is called from
  `src/hooks/useTherapistClientChat.ts` with a real row id the caller already has for their
  own conversation. Reviewed and judged low-severity/likely-benign rather than a genuine gap
  — flagged for completeness, not fixed, since tightening it would need to know the
  legitimate set of callers (both party to the connection, presumably) with more certainty
  than static analysis gives.

## 5. Edge functions using the service-role key

`PERFORMANCE_AUDIT.md` already confirmed (via a repo-wide search for `new Pool`/`pg.Pool`)
that no edge function talks to Postgres directly — all 97 go through `supabase-js`
(PostgREST) — so this check builds on that rather than re-deriving it, and focuses on
whether each function authenticates its *caller* before acting with the service-role key's
RLS-bypassing power. Spot-checked a representative handful across different trust models,
not all 97 (85 of 97 reference a service-role key at all):

- **User-facing, JWT-verified** (via the shared `verifyJwt()` helper in
  `supabase/functions/_shared/auth.ts`): `self-delete-account`, `delete-user-account`,
  `delete-organization`, `generate-session-prep`, `support-chat`. All five check
  `verifyJwt(req.headers.get('Authorization'))` before doing anything with the service-role
  client, and — checked specifically for `delete-organization` — re-derive the caller's
  identity from the verified JWT's `user.id` (never a client-supplied field) before calling
  `is_org_admin(organization_id, user.id)` to authorize the deletion itself. This is the
  correct pattern: JWT verification establishes *who*, and a second explicit role/relationship
  check establishes *may they do this*, rather than treating "has a valid JWT" alone as
  sufficient for an admin-only action.
- **Webhook, signature-verified, no user JWT**: `stripe-webhook` verifies
  `stripe.webhooks.constructEventAsync(body, signature, webhookSecret)` cryptographically —
  correct, since Stripe (not a signed-in user) calls this endpoint and there is no JWT to
  check.
- **Scheduled/cron, shared-secret-verified**: `send-therapist-weekly-review` checks an
  `x-cron-secret` header against `CRON_SECRET` (or a service-role bearer) rather than a user
  JWT — correct for a background job with no human caller, though its per-client-loop query
  pattern was already flagged (not fixed, out of this audit's scope) in
  `PERFORMANCE_AUDIT.md` §3.

No function in this sample trusted a client-supplied user id over the verified JWT's own
`user.id`. The remaining ~80 service-role-using functions were **not** individually
re-verified — this is a spot check of a representative handful per the task's own
instruction, not an exhaustive pass, and that limit is stated plainly rather than implied.

## 6. Client-side permission gates are backed by the same check server-side

Spot-checked the two consoles the task named:

- **Admin console** (`src/pages/Admin.tsx`): `/admin` is routed behind only `<RequireAuth>`
  (signed-in, not role-specific) in `src/App.tsx` — the actual admin gate is inside the
  component itself (`if (!authLoading && userRole !== 'admin') navigate(...)`, and every
  admin-only data fetch is separately conditioned on `user && userRole === 'admin'`). This
  client-side gate is backed by the real boundary regardless: every table/RPC it reads
  (`profiles`, `user_roles`, `risk_flags`, `admin_set_user_role`, `admin_set_user_moderation`,
  etc.) independently requires `has_role(auth.uid(), 'admin')` server-side (confirmed in §4),
  so even a user who bypassed this client-side redirect via dev tools would hit empty results
  or a `RAISE EXCEPTION 'forbidden'` on every actual operation, not real data.
- **Therapist console** (`src/components/auth/RequireTherapist.tsx`): similarly a
  client-side-only UX gate (checks `userRole` with a fallback query to the user's own
  `therapist_applications` row, per AGENTS.md's fail-closed/bounded-retry rule for
  account-dependent guards — already correctly implemented, not a new finding) — backed by
  the real connection/role checks on every actual client-data RPC, §4.2's fixes very much
  included.

Both match the required doctrine: the visible gate is a UX convenience, and the actual
authorization is independently enforced server-side. This was a two-console spot check per
the task's own instruction, not an exhaustive re-walk of every component's role-based
rendering.

## Verification

- `npx tsc --noEmit` — clean, no errors.
- `npm run lint` — 0 errors, 1247 pre-existing warnings (all `@typescript-eslint/no-explicit-any`
  in files this PR did not touch; none introduced by this change, since this change is
  `.sql`-only).
- `npx vitest run` — 534 tests across 81 files, all passing.
- `npm run build` — succeeds.
- No `.sql`-adjacent TypeScript was changed and no new test was added, because this PR's
  changes are four migration files only. As the task itself anticipated: a new migration
  file alone is not exercised by any of the above — none of them run a query against a real
  Postgres instance, and this sandbox has no live database to run one against. That is
  stated here plainly rather than implied by silence.

## Summary of changes

| # | File | What it fixes |
|---|---|---|
| 4.1 | `supabase/migrations/20261105080000_fix_therapist_clients_self_activation_gap.sql` | Therapist-initiated `therapist_clients` INSERT can no longer set `status = 'active'` directly |
| 4.3 | `supabase/migrations/20261105090000_fix_caller_supplied_id_oracle_functions.sql` | `therapist_can_view_client()` and `moderator_can_view_profile()` now require the caller to be the party they're asking about |
| 4.2 | `supabase/migrations/20261105100000_fix_client_rpcs_missing_auth_uid_check.sql` | Four therapist-console RPCs now require `auth.uid() = p_therapist_id` before returning a client's check-ins/assessments/risk flags |
| 4.4 | `supabase/migrations/20261105110000_fix_convert_external_to_internal_self_assert.sql` | `convert_external_to_internal()`'s client-initiated path now requires an actual email match, not just `auth.uid() = p_user_id` |

Everything in §4.5, plus the method correction in §1, is **flagged for human review and
intentionally not changed** — either because fixing it would require a judgment call about
intended design this static pass can't make with confidence, or because the fix would need
to be consistent with `has_role()`'s own deliberately-broad design rather than applied to
one derivative function at a time.
