
## Deeper rescan results

Re-ran the full security scan. 130 findings total across 3 scanners.

### Comparison against current @security-memory

The 3 findings previously ignored (`therapist_reviews.reviewer_user_id`, `early_access_signups.email`, `email_unsubscribe_tokens`, `therapist_referrals.invitee_email`) **did not resurface** — column-level REVOKE + admin-only RLS held up.

The deeper `supabase_lov` agent surfaced **3 new findings** not previously documented.

### New actionable findings (2)

1. **`user_achievements` — self-grant exploit** (MISSING_RLS_PROTECTION)
   INSERT policy is `auth.uid() = user_id` with no validation of `achievement_id`. Any signed-in user can award themselves any achievement (badges, streak rewards, etc.).
   **Fix:** Restrict INSERT to `service_role`, route grants through a `SECURITY DEFINER` RPC (or trigger) that validates the user actually earned the achievement.

2. **`therapist_clients` — client can rewrite sensitive columns** (MISSING_RLS_PROTECTION)
   Policy `Clients can update own connection status` uses `USING (auth.uid() = client_user_id)` with no `WITH CHECK` and no column scope. A client can flip `messaging_disabled`, mutate `settings` jsonb, change `status`, or set `is_demo` — undermining therapist controls.
   **Fix:** Replace with a column-scoped UPDATE policy (e.g. only allow `status` transitions client-side) and add a `WITH CHECK` mirroring the USING clause. Sensitive columns (`messaging_disabled`, `settings`, `is_demo`) move to therapist-only or service_role writes.

### Advisory only (1)

3. **`profiles` — mixed public/sensitive columns** (EXPOSED_SENSITIVE_DATA, advisory)
   Default-deny is in place; finding is a reminder not to introduce anon/SSR routes that read the full row. No code change required now; record in memory to keep future edits safe.

### Known noise (127, no action)

- ~115× `SUPA_anon_security_definer_function_executable` / `SUPA_authenticated_security_definer_function_executable` — our `has_role`, `cleanup_user_data`, invite-code lookup, etc. are intentionally callable; each is hardened with explicit auth checks and stable `search_path`. Already justified in memory.
- 4× `SUPA_function_search_path_mutable` — leftover helper functions; low-risk warn.
- 1× `SUPA_extension_in_public`, 1× `SUPA_rls_policy_always_true`, 1× `SUPA_public_bucket_allows_listing` — all previously reviewed (public marketplace reads, public therapist-avatar bucket).

These are batched in a single `ignore` call with a justification pointing at the memory entry.

### Execution order (build mode)

1. **Migration A — `user_achievements` hardening**
   - Drop existing INSERT policy.
   - `REVOKE INSERT ON public.user_achievements FROM authenticated;`
   - Add `SECURITY DEFINER` RPC `grant_achievement(_achievement_id text)` that validates earn conditions per achievement type and inserts as service_role; `GRANT EXECUTE` to `authenticated`.
   - Update any client code currently calling `from('user_achievements').insert(...)` to use the new RPC.

2. **Migration B — `therapist_clients` UPDATE scope**
   - Drop `Clients can update own connection status`.
   - Recreate as: `FOR UPDATE TO authenticated USING (auth.uid() = client_user_id) WITH CHECK (auth.uid() = client_user_id AND messaging_disabled IS NOT DISTINCT FROM (SELECT messaging_disabled FROM therapist_clients t WHERE t.id = therapist_clients.id) AND is_demo IS NOT DISTINCT FROM (...) AND settings IS NOT DISTINCT FROM (...))` — or simpler: split into two policies, one therapist-only for sensitive cols, one client-only for `status`.
   - Verify therapist policy still allows updating `messaging_disabled` etc.

3. **Mark findings**
   - `mark_as_fixed` the two MISSING_RLS_PROTECTION findings post-migration.
   - `ignore` the 127 linter noise findings + the `profiles` advisory, pointing at memory.

4. **Update @security-memory**
   - Add: `user_achievements` writes are RPC-gated.
   - Add: `therapist_clients` client UPDATE is column-scoped to `status`.
   - Add: `profiles` full-row reads are default-deny; marketplace must always project public columns explicitly.

### Want me to proceed?

Two real issues, both fixable with small RLS migrations. The rest is documented noise. Approve and I'll implement migrations A + B, update memory, and close the scanner findings.
