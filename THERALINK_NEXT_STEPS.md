# Theralink — Next Steps

Status: **proposals only**. No code, schema, grants, or production data have been changed. No real client records were queried, exported, or reproduced anywhere in this investigation — every finding below is verified against source code, migration files, and the generated type definitions only.

This document has two independent parts, as requested: a privacy remediation plan (Part 1) and an updated Moments implementation readiness review (Part 2). Part 1 does not depend on Part 2 proceeding, and should be read and decided on its own.

---

# PART 1 — THERAPIST-SHARING PRIVACY REVIEW

## 1. Verification: is the finding real?

Yes, confirmed directly in code — but closer, line-by-line inspection this pass refined the picture in three ways that matter for how it should be fixed. Stated precisely:

- **`user_tool_entries` has no per-entry therapist-sharing column**, confirmed by reading every migration that ever touched this table (14 migrations, full history, Section 3) — the table was created with no such column and none was ever added.
- **No RLS policy has ever granted a therapist read access to `user_tool_entries`** — its only policy, since creation, is `"Users can manage own tool entries" FOR ALL USING (auth.uid() = user_id)`. Under row-level security alone, a therapist querying this table directly (the normal client-side path) gets zero rows for any client. The exposure exists **only** through two privileged server-side paths that bypass RLS — not through any gap in RLS itself.
- **There is a consent gate, but it's coarser than it should be, not absent.** `generate-session-prep` already calls `requireAiConsent(..., "therapist_sharing")` before running at all — a client who has turned off "Share summaries with my therapist" in Settings gets no digest generated, full stop, same as for every other data type. The gap is specifically that *once that feature-level consent is on*, `check_ins`, `reflections`, and `captured_moments` are additionally filtered per-entry (`is_shared_with_therapist = true` / `shared_with_therapist = true`), while `user_tool_entries` is not — every tool/moment entry in the lookback window is included, with no way to exclude an individual one. The original implementation plan's wording ("no consent check") was imprecise; the accurate statement is **"a coarser consent than every sibling data type in the same function, with no per-entry override."**
- **Caller identity is correctly enforced on both paths** — `generate-session-prep` derives the therapist's id from a verified JWT, never a client-supplied parameter, and `get_client_tool_usage_for_therapist` had a caller-identity guard (`auth.uid() = p_therapist_id`) injected in a later security-hardening migration (`20260711133535`, alongside 7 other therapist-facing RPCs). Neither function can be used to impersonate a different therapist or pull an arbitrary client's data without a real, active `therapist_clients` connection.

## 2. Exactly which records and data types are affected

**Affected data type:** rows in `user_tool_entries` — `tool_type` (which exercise/moment) and `entry_data` (the free-text/JSON content written) and `created_at`.

**Which of the 13 Moment flows contribute to this table:** Anger, Anxious, Can't sleep, Ground, Numb, Overthinking, and part of Low (6.5 of 13 — see Part 2 for the full flow-by-flow map). All 34 Toolkit exercise components that persist anything also write here.

**Affected population — bounded, not "everyone":**
- A row is only reachable by a therapist if (a) the client has turned on "Share summaries with my therapist" (`ai_therapist_sharing_enabled`, default **on**, per `DEFAULT_CONSENT` and the Settings copy) **and** (b) a real, `status = 'active'` row exists in `therapist_clients` connecting that specific therapist to that specific client. A client with no connected therapist, or who turned the Settings toggle off, is not affected.
- Within that bounded population, every `user_tool_entries` row from the last 90 days is included via `generate-session-prep` (the live path) whenever that therapist opens the Session Prep feature for that client.
- `get_client_tool_usage_for_therapist` (aggregate counts only, not entry content) is **not called anywhere in the current UI** — it exists in the database and is reachable directly via RPC by any authenticated therapist for their own connected clients, but nothing in the product today triggers it.

## 3. All therapist-facing (and adjacent) functions/RPCs inspected

| Function | Reads `user_tool_entries`? | Live in UI today? | Consent gating | Verdict |
| --- | --- | --- | --- | --- |
| `generate-session-prep` (edge fn) | **Yes — full `entry_data` content** | **Yes** — called from `TherapistClient.tsx`, `Therapist.tsx` | Coarse (`ai_therapist_sharing_enabled`) only; no per-entry filter | **The real, live gap — fix first** |
| `get_client_tool_usage_for_therapist` (RPC) | Yes — aggregate counts/last-used only, not content | No current caller in `src/` | Same coarse gap, plus: caller-identity-guarded, audit-logged per call | Dormant but exploitable via direct RPC call; fix alongside #1, lower urgency |
| `get_client_checkins_for_therapist`, `get_client_checkins_since_last_session`, `get_client_risk_flags_for_therapist`, `get_client_profile_for_therapist`, `get_therapist_client_count`, `get_therapist_earnings`, `get_client_assessments_for_therapist` | No | — | — | Out of scope for this finding; confirmed none reference `user_tool_entries`. All carry the same caller-identity guard as above (hardened together in migration `20260711133535`) |
| `admin_view_user_checkins` (RPC) | No (reads `check_ins`, not this table) | N/A — admin oversight tool | Admin role required + mandatory written reason + full audit log entry per access | Appropriately designed "break-glass" pattern for abuse/safety investigation, not a sharing-consent feature. Not a gap. |
| `founder_platform_analytics`, `founder_dashboard_data`, `founder_signup_journeys` | Yes, but **aggregate counts or bare timestamps only** — no `tool_type`, no content, no name attached in the activity-bucket queries | Founder/admin dashboard | Hardcoded single founder email, or `has_role('admin')` | Low risk — no individually-identifiable content exposed |
| `founder_activity_feed` (RPC) | **Yes — name + specific `tool_type` completed**, platform-wide, no therapist-relationship requirement at all | Reachable via RPC; **not currently called in `src/`** | Hardcoded single founder email only; **no audit log entry at all** | See Section 8 — a different, separate finding, flagged below |

## 4. Immediate containment measures (no schema change required)

These can ship fast, independently of the proper fix in Section 5:

1. **Stop including `user_tool_entries` content in `generate-session-prep`'s output** — remove that query from the `Promise.all` and from the generated summary entirely. This is a small code change, deployable immediately, with no data loss (the table keeps accumulating entries normally; nothing is deleted). Session Prep will temporarily not mention Toolkit/Moment activity until Section 5 ships. Recommend this as the first thing merged, independent of everything else in this document.
2. **Revoke EXECUTE on `get_client_tool_usage_for_therapist` from `authenticated`** (`REVOKE EXECUTE ON FUNCTION public.get_client_tool_usage_for_therapist(uuid, uuid) FROM authenticated;`). Zero feature loss, since nothing in the UI calls it today.
3. Communicate internally (not to users yet — nothing user-facing needs to change until Section 5 ships) that Session Prep's Toolkit-activity line is temporarily disabled.

## 5. Proper client-controlled sharing mechanism

1. **Add `is_shared_with_therapist boolean NOT NULL DEFAULT false`** to `user_tool_entries` — additive, non-breaking. **Opt-in default**, matching `check_ins`' already-correct posture, not `captured_moments`' opt-out one — this is new exposure control being retrofitted onto existing data, so the conservative default is the right one here regardless of what any other table defaults to.
2. **Restore the `user_tool_entries` query in `generate-session-prep`**, adding `.eq('is_shared_with_therapist', true)` — bringing it to parity with how `check_ins`/`reflections`/`captured_moments` are already filtered in the same function.
3. **Add the same filter to `get_client_tool_usage_for_therapist`**'s query before re-granting it (or keep it revoked if it's genuinely unused — a product decision, not mine to make unilaterally).
4. **Client-facing control:** given the realistic UX cost of a per-entry toggle across 34+ ad-hoc exercises (no History/revisit UI surfaces them individually today — that's Part 2's job), recommend a **second toggle in `AiConsentSettings.tsx`**, alongside the existing "Share summaries with my therapist" row: *"Share my Toolkit & Moments activity with my therapist"* — off by default, category-level control available immediately without waiting on Part 2's History UI. Once Part 2 ships a real Moments/Toolkit history view, that becomes the natural place to add true per-entry override, with the Settings toggle remaining as the default for anything not individually overridden — exactly the two-level model `check_ins` already demonstrates works (a sensible default plus per-entry control).

## 6. Historical records

- **New column, added with `DEFAULT false`, applies to every existing row retroactively** — nothing already written becomes newly shared; nothing already shared (there was nothing to share before, since this column didn't exist) becomes newly hidden. This is the conservative, lossless choice: no existing row's visibility changes as a side effect of the schema change itself.
- **What was already seen by a therapist before this fix ships cannot be un-seen**, and this plan does not attempt to. What it does do: stop further undisclosed exposure going forward, and log (Section 3's table) that both `generate-session-prep` and the RPC already write `audit_logs` entries — `generate-session-prep` at a feature level (which client, which therapist, when), the RPC at a granular level (explicitly tagged `'THERAPIST_VIEW'` on `'user_tool_entries'`). **Recommend, as a separate follow-up with real database access** (not performed here, per your instruction not to touch production data): query `audit_logs` for historical `GENERATE`/`THERAPIST_VIEW` events against these two functions to scope how many sessions were affected and over what period — a count-only exercise, not a content review, and one the team should run directly rather than through this investigation.

## 7. Respecting existing consent settings

- The existing `ai_therapist_sharing_enabled` feature-level gate is untouched and keeps working exactly as it does today — nothing in this plan weakens or bypasses it. It remains the first gate; the new per-entry column is an *additional* filter applied after it, the same relationship `check_ins` already has with it.
- `captured_moments`' existing opt-out (`true`) default and `check_ins`' existing opt-in (`false`) default are **not** touched or retroactively changed by this plan — those are the person's existing, already-made choices (or the product's existing stated defaults) and this plan doesn't second-guess them. Only the new `user_tool_entries` column gets a conservative default, because it's new, not because the others are being revisited.
- No currently-shared entry becomes hidden as a side effect of this fix, and no currently-hidden entry becomes shared. The only behavioural change for an existing client is that `user_tool_entries` content stops appearing in Session Prep (Section 4) until they explicitly opt back in via the new Settings toggle (Section 5).

## 8. Additional privacy/security risks identified

- **`founder_activity_feed`**: exposes a named individual's specific completed tool/activity platform-wide, gated only by a single hardcoded email string rather than a role check, and — unlike every other founder/admin function reviewed — **writes no audit log entry at all**. Not currently called from the UI, so not an active live risk today, but worth two follow-ups independent of Moments: (a) convert the gate to `has_role(auth.uid(), 'admin')` for consistency with `founder_signup_journeys`, which already does this correctly, rather than relying on one hardcoded email indefinitely; (b) if this feed is kept, give it an audit log entry matching the pattern every other sensitive-access function in this codebase already follows.
- **`user_tool_entries.user_id` has no foreign-key constraint to `auth.users`** (unlike `check_ins` and `captured_moments`, both `ON DELETE CASCADE`). Account deletion currently relies entirely on `cleanup_user_data()`'s explicit `DELETE FROM user_tool_entries WHERE user_id = target_user_id` line. This works today, but is a weaker guarantee than a database-level cascade — if any future account-deletion path is added that doesn't call this exact function, rows would orphan silently with no constraint to catch it. Recommend adding the FK as defense-in-depth, independent of this plan's other changes.
- **Two separate migrations both contain a `DELETE FROM user_tool_entries WHERE user_id = target_user_id` line** (`20260216070423` and a later `20261002000001_sever_client_link_on_session_notes_delete`), in what appear to be two different functions. Worth a quick confirmation in review that these are intentionally separate cleanup paths (e.g., one for full account deletion, one for severing a specific therapist-client link) rather than a leftover duplicate — not fully re-investigated here given scope, flagged for the team to confirm directly.

---

# PART 2 — MOMENTS IMPLEMENTATION READINESS

Re-reviewing the existing `THERALINK_MOMENTS_IMPLEMENTATION_PLAN.md` against each of your eight checks, now informed by Part 1's deeper findings.

**✅ All 13 flows accounted for.** The original plan's Section 3a table is confirmed accurate and now independently re-verified this pass: Anger, Anxious, Can't sleep, Ground → `user_tool_entries`; Lonely, (part of) Low → `check_ins`; Overwhelmed → `captured_moments`; Far away, Grieving, Panicky, Spiralling → nothing persisted today. No 14th path was found in this deeper pass.

**✅ The four silent flows are addressed, with one refinement.** The plan already treats Far away/Grieving/Panicky/Spiralling as net-new save behaviour, not a migration (correct — there's nothing to migrate). Worth adding explicitly: Spiralling has no persistence *in this flow*, but a separate crisis-escalation path (`spiral_sessions`) exists outside it — confirmed, again, that `Spiralling.tsx` itself makes no Supabase calls at all, so there's no risk of the Moments migration colliding with the crisis-flow's own storage.

**⚠️ `captured_moments` and therapist session-prep — now more consequential than Part 1 of the original audit suggested.** The original plan correctly identified that `captured_moments` is read by `generate-session-prep`, gated by its own `is_shared_with_therapist`. Part 1 of *this* document found that `generate-session-prep` pulls from `user_tool_entries` without equivalent gating. This matters directly for Moments sequencing: **do not migrate Moments onto `check_ins` without also closing Part 1's gap**, or the migration would simply move 6 of the 13 flows' content from one ungated table (`user_tool_entries`) into a differently-but-also-currently-ungated situation only if the new `check_ins` rows aren't correctly defaulted. They will be — `check_ins.is_shared_with_therapist` already defaults to `false` and is already respected everywhere — so migrating onto `check_ins` is actually the single best thing this plan does for those 6 flows' privacy posture, *provided* the backfill (Section 4 of the original plan) explicitly sets `is_shared_with_therapist = false` on every backfilled row rather than leaving it to whatever default applies, and provided Part 1's fix ships first or alongside, so the *old* `user_tool_entries` rows (kept in place during the dual-write period) aren't still being read unfiltered by Session Prep in the meantime.

**✅ `check_ins` can safely support the proposed unified experience.** Re-confirmed: RLS policy is `FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)` for the owner, plus a separate, correctly-gated therapist SELECT policy (`is_shared_with_therapist = true AND therapist_can_view_client(...)`) added in migration `20260615212654` specifically to close an earlier sharing-flag bypass bug on this exact table — meaning `check_ins`' sharing enforcement has already been through one real security-hardening pass. Foreign key is `ON DELETE CASCADE` to `auth.users`. No new risk introduced by extending it.

**✅ Three proposed columns remain sufficient**, with one addition recommended by this pass: add `is_shared_with_therapist` handling explicitly into the backfill script's column list (it already exists on `check_ins`; the original plan didn't need to add it, but the migration script must explicitly set it to `false` for every backfilled row rather than relying on the column default, since a backfilled row's intent should be deliberate, not incidental).

**✅ Historical records can be preserved** — the original plan's dual-write, nothing-deleted approach stands; no change needed from this review.

**✅ History and Progress integrations are covered** in the original plan's Sections 2 and 5; no gap found in this pass.

**✅ Rollback remains possible** — unchanged from the original plan; the new recommendation (explicit `is_shared_with_therapist = false` on backfilled rows) doesn't add any rollback complexity, since it's just one more column value to revert alongside the others.

## Updated sequencing recommendation

Ship Part 1, Sections 4 (immediate containment) and 5 (proper fix) **before or alongside** the original plan's Phase 1 (Moments data-model migration) — not after. The two were previously framed as independent; they aren't fully independent, because Phase 1's dual-write period means old `user_tool_entries` rows stay live and readable by Session Prep for the duration of that period regardless of what Moments does. Closing Part 1's gap first means the dual-write period is strictly safer than today, at every point along the way, rather than merely "safe once everything is finished."

---

Waiting for approval on both parts before any implementation, migration, grant change, or deployment.
