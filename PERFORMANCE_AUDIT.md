# Performance audit

Produced for THERALINK_MASTER_ROADMAP.md's performance-audit item: query
plans, indexes, pagination, connection pooling, and concurrent-load review.

**What this is and isn't.** This sandbox has no Supabase service-role key,
DB connection string, or dashboard access (confirmed earlier this session
when migrations/deploys were found to be blocked for the same reason) — so
there is no way to run `EXPLAIN ANALYZE` against the real database, check
actual table sizes, or watch a live connection pool. This is a **static**
audit: reading every migration and every query call site, cross-referencing
them, and reporting what the code and schema history actually say. Two
concrete bugs found this way were fixed directly (see §6); everything else
is a dated, cited finding for a human with database access to confirm and
prioritize — not a claim about real-world query latency this sandbox has
no way to measure.

## Method

Built from two full passes over the codebase:

1. Every `CREATE (UNIQUE) INDEX` statement across all 438 files in
   `supabase/migrations/*.sql`, grouped by table.
2. Every `supabase.from(<table>)` call site across `src/**` and
   `supabase/functions/**` for the ~15 highest-traffic tables, checked for
   unbounded reads, N+1 loops, and single-row queries not using
   `.single()`/`.maybeSingle()`.

Both passes cross-checked a sample of their own findings against the
actual file contents before being written up here — several raw findings
turned out to need correction once read in full context (see §3 and §4).

## 1. Indexes

No consolidated schema baseline exists — 438 incremental migrations, 82
separate `CREATE TABLE` statements scattered across the whole history, so
the only way to know what indexes actually exist on a table today is to
read every migration that touches it, which is what this did.

Coverage on the highest-traffic tables:

| Table | Indexed on `user_id`? | `(user_id, created_at)`-style composite? |
|---|---|---|
| `check_ins` | yes | yes — 3 variants (plain, `entry_type`-scoped, `moment_type`-scoped partial) |
| `user_tool_entries` | yes | yes (`idx_user_tool_entries_user_created`, added in #175 this session) |
| `action_completions` | yes | yes — `(user_id, completed_at DESC)` |
| `chat_conversations` | yes | no — separate `(user_id)` and `(updated_at DESC)` indexes |
| `chat_messages` | n/a — no `user_id` column; scoped via `conversation_id` | indexed on `(conversation_id)` only |
| `user_memory_facts` | no (composite-only) | n/a — closest is `(user_id, user_forgotten, importance DESC, last_seen_at DESC)` |
| `notifications` | yes | yes — see the collision fixed in §6 |
| **`audit_logs`** | **no index at all beyond the implicit PK** | — |
| `therapist_clients` | yes | n/a — has `(therapist_user_id, status)` instead |
| `client_requests` | no (composite/partial only) | n/a — has a partial unique index on pending requests instead |
| `captured_moments` | yes | yes |
| `user_library_guide_state` | no (composite-only) | partial, on `last_viewed_at` |
| `check_in_dimensions` | yes | yes — was duplicated, see §6 |

**`audit_logs` has zero indexes.** Every write site (`TherapistApplicationsTab.tsx`,
`generate-session-prep`, `delete-user-account`, `self-delete-account`) is an
insert — there is currently no reader anywhere in the app despite the RLS
policy ("Admins can view audit logs") anticipating one. Low urgency today
because nothing queries it yet, but whoever builds an admin audit-log
viewer should add `(table_name, accessed_at DESC)` **before** shipping that
feature, not after it's slow.

Three other migration-history-only findings:

- **`client_intake_forms`'s apparent duplicate `CREATE TABLE`** in
  `20261021030000_intake_gated_connection_requests.sql` is intentional and
  self-documented — the migration's own comment explains it's defensively
  recreating a table the evidence suggested never actually ran, not an
  accidental duplicate.
- Exactly 3 `DROP INDEX` statements exist in the whole history, in 2
  files, and both are immediate drop-and-recreate (a deliberate rename),
  never a drop with nothing replacing it.
- Two separate index-name collisions were found and are covered in §6
  below, since one of them was fixed directly.

## 2. Pagination

`History.tsx` already does this correctly — `.range()`-based "load more"
pagination (lines 130, 172) — as do every date-windowed insight hook
(`useProgressStory.ts`, `usePersonalInsights.ts`, `useProgressReport.ts`,
`useWellbeingAreas.ts`, `MonthInReview.tsx`) via an explicit `gte`/`lte`
window rather than an unbounded read.

Genuinely unbounded reads found (no `.limit()`, no date window, not a
`head: true` count, not a one-row-per-user table):

- **`src/hooks/useActivityFeed.ts`** — all 5 of its parallel queries
  (`check_ins`, `skill_practice_log`, `spiral_sessions`,
  `module_completions`, `thought_challenges`) are unbounded on the `'all'`
  dateRange branch. **Corrected finding: this hook has zero importers
  anywhere in `src/` — it's dead code.** The unbounded-read bug is real but
  currently inert. Left undone here (a performance audit isn't the place
  to decide dead-code removal on its own), but flagged explicitly: either
  wire it up with a `.limit()` from day one, or remove it, rather than
  leaving a live unbounded-query bug sitting unused and un-reviewed.
- **`supabase/functions/support-chat/index.ts`'s conversation-history
  read** — fixed directly, see §6 (this one wasn't inert: it runs on every
  message of every conversation).
- Several Toolkit components (`WorryTimeScheduler.tsx`,
  `BoundaryBuilder.tsx`, `InnerCriticTranslator.tsx`) read all of a user's
  saved entries for one tool type with no limit. Low severity — naturally
  low-volume (occasional saves per tool) — not fixed here, noted for
  whoever next touches those files.
- `update-intelligence-profile` and `send-streak-reminder` run
  platform-wide `check_ins` scans (all users, a day/45-day window) with no
  limit. These read `user_id` only for cohort-building, not full rows, and
  look like an intentional batch job rather than a bug — flagged as a
  forward-looking scale concern (keyset-paginate once the user base is
  large enough that a single unbounded scan becomes slow), not an urgent
  fix.

Admin dashboard note: `Admin.tsx`'s profile/risk-flag lists are capped at
100/50 rows (`.limit(100)`, `.limit(50)`) with no further pagination to
browse past that — reasonable for an overview today, worth adding
`.range()`-style paging if the admin team ever needs to browse beyond the
most recent cohort.

## 3. N+1 query patterns

Three real loop-per-item patterns found, reviewed individually rather than
taken at face value:

- **`supabase/functions/send-streak-reminder/index.ts`** — loops over
  every at-risk user and issues one `check_ins` query per user inside the
  loop. Should be one `.in('user_id', eligibleUsers).gte(...)` query,
  grouped by user in memory afterward. Could be hundreds of round-trips on
  a large user base. **Not fixed here** — this is an edge function this
  sandbox cannot deploy or test against a live database, and the fix
  requires restructuring the grouping logic, not a one-line cap. Flagged
  for whoever has deploy access.
- **`supabase/functions/send-therapist-weekly-review/index.ts`** — loops
  over a therapist's client list and issues 3 queries per client
  (parallelized within each client via `Promise.all`, but not across
  clients). Same recommendation and same "not fixed here" reasoning as
  above.
- **`src/hooks/useOfflineSync.ts`** — loops over pending offline check-ins
  and inserts them one at a time rather than in a single batched
  `.insert([...])` call. **Reviewed and corrected: this is not a bug.** The
  loop's whole purpose is per-item success/failure handling — a synced
  item is individually deleted from the local pending queue, and a failed
  one is individually marked as attempted, so one bad row can't block the
  rest of the queue from syncing. A single batched insert would lose that
  granularity (one row's failure typically fails the whole statement). The
  sequential shape here is a deliberate trade-off for offline-sync
  correctness, not an oversight — left exactly as it is.

## 4. Single-row queries not using `.single()`/`.maybeSingle()`

No case found of a truly unindexed, unlimited "assume the first row" read.
A real but low-severity pattern recurs across ~7 Toolkit "load my one saved
entry" components (`HabitTracker.tsx`, `MicroTaskGoals.tsx`,
`RelapsePreventionPlan.tsx`, `CrisisCopingPlan.tsx`,
`SafePlaceVisualization.tsx`, `SelfSoothingKit.tsx`, `SessionPrep.tsx`):
each already correctly caps with `.limit(1)`, then reads `data?.[0]`
instead of using `.maybeSingle()`'s native single-object response. Purely
stylistic — not a correctness or performance bug, since the read is
already bounded — not worth touching 7 files for on its own. Noted because
two other files (`Onboarding.tsx`, `ConnectTherapistCard.tsx`) already
defensively handle "is this an array or an object?", suggesting this exact
ambiguity has caused confusion here before.

## 5. Connection pooling & client lifecycle

- The frontend uses a single module-level `supabase-js` client
  (`src/integrations/supabase/client.ts`) — one client instance for the
  whole app session, not re-created per request. Correct.
- All 97 edge functions talk to the database through `supabase-js`
  (PostgREST), never a raw `pg`/`postgres.js` connection — confirmed via a
  repo-wide search for `new Pool`/`pg.Pool`/direct Postgres connections,
  which found none. This means connection pooling is handled by Supabase's
  hosted pooler (Supavisor) at the infrastructure level, not by anything in
  this repository — there's nothing in `supabase/config.toml` or the
  migration history that configures pool mode or size, because that's a
  dashboard-level setting this sandbox has no access to. **Not verifiable
  from here**; worth a human confirming pooler mode (transaction vs
  session) and max client count in the Supabase dashboard directly, since
  this audit can only confirm the app-level pattern is already correct.

## 6. Concurrent-load / rate-limiting posture

This session already completed a dedicated rate-limiting triage (#190,
"across 61 edge functions"). Re-checking the current count: **97 edge
functions exist today, and 67 of them reference `checkRateLimit`** — the
function count has grown since #190 ran, so roughly 30 functions are
outside whatever that triage covered. Not re-triaged here (rate limiting
is an availability/abuse concern more than a raw performance one, and #190
already owns that scope) — flagging the drift so whoever owns #190's
follow-up knows the count has moved.

Concurrency-safety spot checks:

- `has_role()` (the function nearly every RLS policy with elevated access
  calls) is `STABLE SQL`, letting Postgres evaluate it once per statement
  rather than once per row — correct practice already in place.
- `user_roles` has a `UNIQUE (user_id, role)` constraint, which also serves
  as `has_role()`'s lookup index — no separate `CREATE INDEX` needed, and
  none exists, correctly.
- Every race condition this session already hunted down (#42 crisis-flagging,
  #46 session-decline, #50 connection-request accept/decline) was fixed via
  a DB-level constraint or guard, not just an application-level check —
  the right layer for a concurrency fix. No new races found in this pass;
  this audit focused on throughput/read-cost, not re-running that race-condition
  sweep.

## 7. Fixed in this PR

Two index-definition bugs, found only by reading the full migration
history rather than the latest state, and one unbounded read that runs on
every single turn of every real conversation (not dead code, unlike
§2's inert finding) — all three safe, narrowly-scoped, and verifiable
without deploy access:

- **`idx_notifications_user_unread` was defined twice under the identical
  name with two different definitions**, both guarded by
  `CREATE INDEX IF NOT EXISTS`:
  `20260520050817_...sql` → `(user_id) WHERE read_at IS NULL AND dismissed_at IS NULL`;
  `20260722041625_...sql`, a later migration → `(user_id, read_at) WHERE read_at IS NULL`.
  Postgres index names are unique per schema, so the second migration's
  `IF NOT EXISTS` silently did nothing wherever the first had already run
  — the live index has stayed the first, narrower one regardless of what
  the second migration's author intended. Fixed in
  `20261105070000_fix_notifications_index_collision_dedupe_check_in_dimensions.sql`
  by dropping the original and recreating the later-intended definition
  under a new name (`idx_notifications_user_unread_v2`), so it actually
  takes effect.
- **A near-identical collision on `user_tool_entries`** (`20261104030000_...sql`
  and `20261105020000_...sql`, this session's own #175, both named
  `idx_user_tool_entries_user_created`) is, on inspection, functionally
  harmless — a btree scans backwards just as efficiently as forwards, so
  `(user_id, created_at DESC)` and `(user_id, created_at)` serve the same
  queries equally well. Documented here as a process landmine rather than
  fixed: the next time two migrations collide on an index name with a
  *materially* different definition, the second will silently never apply
  and nothing will surface that without reading migration source directly.
- **`check_in_dimensions` had two fully duplicate index pairs** — four
  indexes (two pairs of identical column lists under different names)
  doing the work of two, from two migrations 40 minutes apart
  (`20260912063559_...sql` and `20260912100659_...sql`). Pure write-time
  overhead on every insert/update to this table, no read benefit. Fixed in
  the same migration above, dropping the later-named duplicate of each
  pair.
- **`support-chat`'s per-turn conversation-history read was genuinely
  unbounded**, and the result is sent straight to the AI gateway as prompt
  context on every message — unlike §2's dead-code finding, this one runs
  live on every real conversation. Without a cap, both the database read
  and the LLM's input-token cost (real spend, not just latency) grow
  without bound over a conversation's lifetime if it's kept alive across
  many sessions rather than restarted. Fixed by ordering the read
  descending with a `.limit(60)` (30 exchanges — generously past what any
  single real sitting needs) and reversing it back to chronological order
  before use. This only ever trims genuinely old turns from a
  conversation reused across many separate sessions; it's a complete
  no-op for the overwhelming majority of real, shorter conversations.

## 8. Not fixed here — follow-up list

For a human with deploy/DB access to prioritize, roughly severity-ordered:

1. `send-streak-reminder`'s per-user loop → one batched `.in()` query.
2. `send-therapist-weekly-review`'s per-client loop → three batched `.in()`
   queries instead of 3×N.
3. Decide `useActivityFeed.ts`'s fate (wire it up with a cap, or delete it)
   rather than leaving a live unbounded-read bug unused and unreviewed.
4. Add an index to `audit_logs` (`(table_name, accessed_at DESC)` is a
   reasonable starting point) before the first admin audit-log viewer
   ships, not after.
5. Confirm Supavisor pool mode/size in the Supabase dashboard — not
   verifiable from this sandbox.
6. Re-check rate-limiting coverage against the current 97-function count
   as a follow-up to #190.
