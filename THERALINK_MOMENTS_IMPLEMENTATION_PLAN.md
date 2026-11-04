# Theralink Moments — Implementation Plan

Status: **proposal only**. No code, migrations, or production data have been touched. Everything below is for review and approval before any implementation work starts.

This plan goes deeper than the earlier Theralink Product Audit on exactly the areas you asked for — RLS, edge functions, AI integrations, therapist-sharing, History — and in two places it **corrects** what the audit said after closer inspection. Those corrections are called out explicitly where they occur, because they change the recommendation.

---

## 0. Corrections to the original audit

Closer inspection of the database and edge functions surfaced two things the audit got wrong or incomplete:

1. **`captured_moments` is not fully orphaned.** The audit said nothing reads it back except the Memory page. In fact `generate-session-prep` (the therapist pre-session digest generator) reads it directly, gated correctly by `is_shared_with_therapist = true` and an active-client check. The audit's real point stands for the *client-facing* side (it's not in History, not in `progress-insights`), but it is a working input to therapist-facing content.
2. **The 13 Moment flows don't split three ways — they split *five* ways,** and the fault lines don't line up with "which table." Verified flow-by-flow (Section 3): 4 of the 13 flows (FarAway, Grief, Panicky, Spiralling) persist **nothing at all** — no row in any table. A 5th (Ground) writes an entry but never reaches the memory/AI layer. The audit's "3 tables" framing undersold how fragmented this actually is.

A third thing the audit didn't look at, because it was out of scope at the time, turned out to be the single most important finding in this deeper pass:

3. **`user_tool_entries` has no therapist-sharing control at all — and both functions that read it for therapist-facing content apply no sharing filter.** `generate-session-prep` and the `get_client_tool_usage_for_therapist` RPC both pull every row for a connected client with zero per-item consent check, because there's no `is_shared_with_therapist` column to check. Concretely: everything written by Anger, Anxious, Can't sleep, Ground, Numb and Overthinking — plus every one of the 34 Toolkit exercises — reaches a connected therapist's view today, by default, with no way for the person to opt out of any single entry. `check_ins` and `captured_moments` both respect sharing consent everywhere they're read; `user_tool_entries` respects it nowhere. This is a real gap against your stated requirement ("give users control over what gets shared with their therapist") and it exists today, independent of anything this plan proposes to build.

---

## 1. Recommended architecture

**Extend `check_ins` as the single table for all 13 Moment flows. Do not introduce a new table, and do not standardise on `user_tool_entries` or `captured_moments`.**

Reasoning, in order of weight:

- **Sharing consent is correct and already enforced everywhere `check_ins` is read.** `is_shared_with_therapist` defaults to `false` (opt-in) and every consumer — `generate-session-prep`, the therapist check-in RPCs, `progress-insights` — respects it. Building Moments on `user_tool_entries` would inherit finding #3 above into every new Moment; building on `captured_moments` would inherit an opt-*out* default (`true`), which is a worse privacy posture than what `check_ins` already has.
- **It already has almost every field the capture/understand/reflect structure in your brief needs**, with no new table and minimal new columns (Section 3). `free_text`/`opening_answer` (what happened), `mood_int`/`feeling_tags`/`mood_words` (emotions), `reflection`/`reflection_text` (thoughts/reactions), `helped_response` (what helped), `next_steps` (jsonb — already shaped for "what to try differently"). Only an explicit **trigger** field is genuinely missing.
- **Zero new consumers to retrofit.** `check_ins` is already read by `History.tsx` and already a direct input to `progress-insights`. Standardising on `captured_moments` would mean teaching both of those to read a second table; standardising on `user_tool_entries` would mean the same, plus fixing the sharing-consent gap in two therapist-facing functions first.
- **Best-indexed of the three** for the query patterns Moments needs: `(user_id, created_at DESC)`, `(user_id, is_shared_with_therapist) WHERE true`, `(user_id, entry_type, created_at)`.

New columns needed on `check_ins` (additive, nullable, non-breaking):

```sql
ALTER TABLE public.check_ins
  ADD COLUMN moment_type text,       -- 'anger' | 'lonely' | 'overwhelmed' | ... (13 values) | NULL for non-Moment rows
  ADD COLUMN trigger_text text,      -- free text: "what might have triggered this"
  ADD COLUMN trigger_tags text[];    -- optional structured tags, mirrors feeling_tags' shape
```

`entry_type` gets a third value, `'moment'`, alongside the existing `'check_in'` and `'journal'` — this is what lets History (and everything else) distinguish a Moment from an ordinary check-in without disturbing either existing path. `moment_type` then carries which of the 13 flows produced it, reusing the same id strings `MomentsGrid.tsx` already uses (`'anger'`, `'lonely'`, `'overwhelmed'`, etc.), so the grid, the flows and the stored data all speak the same vocabulary.

**The 13 acute-support screens themselves are preserved exactly as designed** (per your instruction) — this is a storage-layer change, not a UX rewrite of the 13 flows. Each flow's own screen, exercise and pacing stays as-is; only *what happens when it saves* changes.

---

## 2. Comparison of database approaches

| | **A. Extend `check_ins`** (recommended) | B. Standardise on `user_tool_entries` | C. Standardise on `captured_moments` | D. New purpose-built table |
| --- | --- | --- | --- | --- |
| Sharing consent correctness | Already correct everywhere | **Broken everywhere it's read today** (finding #3) | Correct, but opt-*out* default | Correct by design, but new |
| New columns needed | 3 (`moment_type`, `trigger_text`, `trigger_tags`) | 1–2, but doesn't fix #3 | 2 (`moment_type`, `trigger_text`/`tags`) + flip sharing default | However many you design in |
| Existing consumers to retrofit | 0 (History, `progress-insights` already read it) | 2 therapist-facing functions need a sharing filter added *before* this is safe to build on | 2 (`progress-insights`, History) | All of them, from scratch |
| Historical data already in the right shape | check_ins rows for Lonely/Low need relabelling only | Needs reshaping into whatever target you pick anyway | Only Overwhelmed's rows qualify | Nothing qualifies; all 13 flows' history needs transforming |
| Risk of re-introducing finding #3 | None | High — the gap is structural, not incidental | None | Depends entirely on the new design |
| Engineering cost | Lowest | Medium (schema + 2 function fixes) | Medium (schema + default change + 2 retrofits) | Highest |

Option A is recommended because it is simultaneously the lowest-cost option and the only one that doesn't require fixing a pre-existing privacy gap as a prerequisite.

---

## 3. Field-by-field data mapping

### 3a. What each of the 13 flows writes today (verified in code, not assumed)

| Flow | Today | Calls `rememberFromText` (reaches AI/memory layer)? |
| --- | --- | --- |
| Anger | `user_tool_entries` (`tool_type: 'anger_vent'`) | Yes |
| Anxious | `user_tool_entries` (`tool_type: 'anxious_write'`) | Yes |
| Can't sleep | `user_tool_entries` (`tool_type: 'cant_sleep_write'`) | Yes |
| Ground | `user_tool_entries` (`tool_type: 'moment_ground_complete'`) | **No** |
| Lonely | `check_ins` (`entry_type: 'journal'` — mis-filed as a Journal entry today, not a check-in) | Yes |
| Low | `user_tool_entries` (`tool_type: 'moment_low'`) **and** `check_ins` (`mode: 'moment'`) | Yes |
| Numb | `user_tool_entries` (`tool_type: 'numb_write'`) | Yes |
| Overthinking | `user_tool_entries` (`tool_type: 'overthinking_reset'`) | Yes |
| Overwhelmed | `captured_moments` (`kind: 'overwhelm_list'` etc., `source: 'moment_overwhelmed'`) | Yes |
| Far away | **Nothing** — no database write at all | No |
| Grieving | **Nothing** | No |
| Panicky | **Nothing** | No |
| Spiralling | **Nothing** (a guided breathing UI; the separate crisis escalation path, if triggered, writes to `spiral_sessions`, not this flow) | No |

### 3b. Target shape on `check_ins`

| Required capture field (your brief) | Existing `check_ins` column | Status |
| --- | --- | --- |
| What happened? | `free_text`, `opening_answer` | Exists |
| What am I experiencing? (emotion) | `mood_int`, `feeling_tags`, `mood_words` | Exists |
| What might have triggered this? | — | **New: `trigger_text`, `trigger_tags`** |
| What thoughts came to mind? | `reflection`, `reflection_text` | Exists |
| How did I respond? | `reflection_text` (shared with above) or `additional_notes` (jsonb, flexible) | Exists |
| What might I need right now? | `needs_help_now` (text[], already exists — currently used by the crisis-adjacent flows) | Exists |
| What helped? | `helped_response` | Exists |
| What did I learn? / What to try differently | `next_steps` (jsonb) | Exists |
| Which moment type / flow | — | **New: `moment_type`** |
| Share with therapist | `is_shared_with_therapist` | Exists, already opt-in |

No field on the required list is missing a home after the three new columns. The four flows that currently persist nothing (Far away, Grieving, Panicky, Spiralling) would start writing a `check_ins` row with `entry_type: 'moment'`, populating whatever subset of these fields that flow's own screen actually asks for — per your instruction, a quick capture should not force every field.

---

## 4. Historical migration and rollback strategy

**Principle: no existing row is ever deleted, overwritten, or moved in a way that loses information. Every migration step is additive or a copy.**

1. **Schema migration** (additive only): add `moment_type`, `trigger_text`, `trigger_tags` to `check_ins`. Fully backward-compatible — every existing row gets `NULL` in the new columns, every existing query keeps working unchanged.
2. **Relabel in place, don't move:** the ~2 flows already in `check_ins` (Lonely, Low) get a data-only migration that sets `entry_type = 'moment'` and `moment_type = 'lonely'` / `'low'` on their existing rows (currently mis-filed as `'journal'` / loosely tagged `mode: 'moment'`). This is a single `UPDATE ... WHERE` per flow, reversible by re-running the opposite `UPDATE`.
3. **Backfill, don't delete, from `user_tool_entries`:** for the 7 flows there (Anger, Anxious, Can't sleep, Ground, Low, Numb, Overthinking), `INSERT INTO check_ins (...) SELECT ... FROM user_tool_entries WHERE tool_type IN (...)`, mapping each flow's known `entry_data` JSON keys onto the new `check_ins` columns. **The original `user_tool_entries` rows are left in place, untouched** — they remain exactly as they are today so nothing that currently reads `user_tool_entries` (the `moment-writing.ts` AI-context helper, `generate-focus-plan`, `support-chat`, `converse-checkin`, `generate-checkin-question`) breaks or sees a gap. The new `check_ins` rows are additive copies, not a move.
4. **Backfill, don't delete, from `captured_moments`:** same pattern for Overwhelmed's rows — copy into `check_ins`, leave the `captured_moments` rows in place (since `generate-session-prep` still reads them, per the correction in Section 0).
5. **Dry run first, on a copy.** Before touching real data: run steps 2–4 against a snapshot/staging copy of the database, then diff row counts per flow (source table count vs. new `check_ins` rows with that `moment_type`) to confirm no row is lost or duplicated before running against production.
6. **Rollback:** every step above is either a pure schema addition (rollback = drop the 3 columns, which is safe since nothing else references them yet) or an `INSERT`/`UPDATE` whose effect is scoped to rows carrying the new `moment_type` values — rollback = `DELETE FROM check_ins WHERE moment_type IS NOT NULL AND <backfill batch marker>` for the copied rows, or revert the `UPDATE` for the relabelled Lonely/Low rows. Tag every migrated/backfilled row with a `migration_batch` marker (a short-lived column or a one-off audit table) specifically so this rollback can target exactly what the migration touched and nothing else.
7. **Old write paths are not removed in this phase.** The 13 flow components keep writing to their current table *and* the new `check_ins` row, dual-write, for one release cycle before the old write path is deleted from each flow's code — this means if anything is wrong with the new path, the old data keeps accumulating undisturbed and nothing is lost while it's fixed.

---

## 5. Affected files and components

**The 13 flow pages** (each gets its persist-call changed to write `check_ins` instead of/in addition to its current table, plus whichever of the new fields its own screen collects):
`src/pages/moments/{Anger,Anxious,CantSleep,FarAway,Grief,Ground,Lonely,Low,Numb,Overthinking,Overwhelmed,Panicky,Spiralling}.tsx`

**Shared Moments infrastructure:**
- `src/components/dashboard/MomentsGrid.tsx` — no change to the grid itself; its `id` values become the canonical `moment_type` vocabulary.
- `src/components/moments/MomentReflection.tsx` — the end-of-moment reflection step; this is the natural place to collect `trigger_text`/`trigger_tags` without adding a new screen, and to save `next_steps` and `helped_response` after a check-in on whether it helped.
- `src/components/moments/MomentHowTo.tsx`, `MomentChrome.tsx` — layout/chrome, unaffected.
- `src/lib/momentContinuity.ts` — already manages moment-return session state; may need to carry the new fields through a detour (e.g. "try grounding" mid-moment) without losing them.

**History and revisit:**
- `src/pages/History.tsx` — add a `'moments'` filter/category alongside the existing `all/checkins/journal/ritual/toolkit`, driven by `entry_type = 'moment'`; extend `HISTORY_COLUMNS` to select the 3 new columns; extend the `Row` interface.
- `src/components/history/CheckinCard.tsx` (or a new `MomentCard.tsx`) — render the moment-specific fields (trigger, moment_type icon/label) distinctly from an ordinary check-in card.
- `src/lib/historyEntry.ts` (`historyEntryKind`) — add the `'moment'` branch.

**Backend:**
- `supabase/functions/_shared/moment-writing.ts` — once the 7 `user_tool_entries`-sourced flows dual-write to `check_ins`, decide whether this helper also needs to read the new `check_ins.trigger_text` field for AI context, or whether `check_ins`' existing text fields already cover it (likely the latter, since `progress-insights` already reads `check_ins` directly).
- `supabase/functions/progress-insights/index.ts` — no change needed to *read* the new rows (it already selects broadly from `check_ins`), but worth extending its pattern logic to use `moment_type`/`trigger_text` once populated, so "recurring patterns" can eventually say *which* moment type a trigger shows up in most.
- A new migration file for Section 4's schema change and backfill.

**Not touched:** the Toolkit (`src/components/tools/*`), Library (`src/pages/Library.tsx`), Tracks/Programs, and the crisis/spiral flow (`spiral_sessions` etc.) are all out of scope for this phase.

---

## 6. Affected database tables and edge functions

| Object | Change |
| --- | --- |
| `check_ins` | 3 new nullable columns; new `entry_type` value `'moment'`; backfilled rows for 9 of the 13 flows (4 relabelled in place, 7 copied from `user_tool_entries`, 1 copied from `captured_moments`) |
| `user_tool_entries` | **No schema change.** Rows left in place for the dual-write period; old write path removed from flow components only after the cutover (Section 4, step 7) |
| `captured_moments` | **No schema change.** Same dual-write/cutover treatment for Overwhelmed |
| `progress-insights` (edge fn) | Optional enhancement to use `moment_type`/`trigger_text` once available; no change required for it to keep working |
| `moment-writing.ts` (shared) | Review only — confirm `check_ins`' existing text fields give AI context parity with what it currently pulls from `user_tool_entries`, before any flow's old write path is removed |
| `generate-session-prep` | No change required for Moments specifically, but Section 0's finding #3 (`user_tool_entries` has no sharing filter) should be fixed here regardless of Moments, since it's a live gap today |
| `get_client_tool_usage_for_therapist` (RPC) | Same — fixing finding #3 touches this function, independent of the Moments work |

**Finding #3 is flagged as a prerequisite, not a Moments deliverable** — recommend fixing it as its own small, fast-tracked change before or alongside Phase 1, since it's a real privacy gap that exists today regardless of whether Moments work proceeds.

---

## 7. Proposed user journey

**Quick capture (any of the 13 flows, unchanged entry point):**
1. Person taps a Moments tile (e.g. "I'm angry") — same grid, same one-tap entry, no new friction.
2. The flow's own exercise plays out exactly as today.
3. At the existing reflection step (`MomentReflection.tsx`), two *optional* additions: "What might have triggered this?" (free text, skippable) and the existing better/same/worse question, now also saved as `helped_response`/`next_steps` instead of only shown in the UI.
4. Saving writes one `check_ins` row with `entry_type: 'moment'`, `moment_type: '<flow id>'`, and whichever fields that flow's screen actually collected. No field is required beyond what's already required today.

**Revisit (new):**
5. History gets a "Moments" filter. Opening an entry shows what was captured, the trigger if one was given, and what helped — a genuine look-back, available for all 13 flow types for the first time.
6. Growth/Progress's existing Patterns section starts drawing on the now-complete Moments data (previously missing 10 of 13 flow types), surfacing things like "you've mentioned feeling overwhelmed most often on Sundays" — using the same two-dated-mentions threshold `progress-insights` already enforces, never a single occurrence.

**Share with therapist:** unchanged in spirit — `is_shared_with_therapist` defaults to off per entry, same as today's Quick Check-in, so nothing becomes more visible to a therapist than the person explicitly allows.

---

## 8. Testing and acceptance plan

**Per-flow (all 13):**
- [ ] Creating a Moment completes and saves without error, with and without the optional trigger field filled in.
- [ ] The saved row has the correct `moment_type` and `entry_type: 'moment'`.
- [ ] A skipped optional field saves as `NULL`, not an empty string or a forced default.

**History / revisit:**
- [ ] All 13 moment types appear under the new Moments filter (regression check against today's state, where only 2 of 13 are visible).
- [ ] Pagination and the existing day-grouping logic in `History.tsx` handle the new entries correctly.
- [ ] A Moment saved before the migration (backfilled) displays identically to one saved after it.

**Editing/deletion:**
- [ ] Confirm current scope: History is read-only today for everyone; Memory.tsx supports delete only for `captured_moments`. Decide explicitly whether Phase 1 adds delete support for Moments in History, or defers it — not assumed either way by this plan.

**Progress integration:**
- [ ] `progress-insights` picks up newly-backfilled and newly-created Moment rows within its existing daily cache cycle.
- [ ] Patterns surfaced from Moments data still require 2+ dated mentions before being shown (no regression on the existing anti-overclaiming rule).
- [ ] No moment-derived insight is phrased as a diagnosis or clinical conclusion (manual content review of sample output).

**Therapist-sharing:**
- [ ] A Moment with `is_shared_with_therapist: false` (the default) never appears in `generate-session-prep` output or any therapist-facing query.
- [ ] A Moment explicitly shared does appear, correctly attributed.
- [ ] Regression test for finding #3's fix: a `user_tool_entries` row never appears in therapist-facing output unless an equivalent sharing check now exists for it.

**Data integrity / migration:**
- [ ] Dry-run row counts match between source tables and backfilled `check_ins` rows, per flow, before production migration.
- [ ] Rollback script tested against the dry-run copy: running it removes exactly the migrated rows and nothing else.
- [ ] Account deletion (`cleanup_user_data` + the `ON DELETE CASCADE` FKs already on all three tables) still fully removes a user's Moments data across all three tables during the dual-write period.

**Mobile / accessibility:** standard pass on the reflection step's new optional fields (trigger input), since it's the only new UI surface this phase introduces — everything else reuses existing screens.

---

## 9. Technical risks and dependencies

| Risk | Severity | Mitigation |
| --- | --- | --- |
| Finding #3 (`user_tool_entries` has no sharing filter) is a live gap independent of this plan | High | Recommend fixing it as a fast-tracked, separate change — don't let it ride on the Moments timeline, but don't build new Moments logic on top of the same unfiltered table either |
| Dual-write period means two write paths can drift (a flow updated to write new fields to `check_ins` but someone forgets the old table still needs the write too) | Medium | Keep the dual-write change mechanical and reviewed per-flow; remove old paths in a single follow-up pass once all 13 are confirmed working, not file-by-file ad hoc |
| Backfilling from `entry_data` jsonb (`user_tool_entries`) into typed `check_ins` columns requires per-flow field mapping, and each flow's JSON shape was written independently over time | Medium | Section 3a's table is the starting map; verify each flow's actual historical `entry_data` keys against a sample before writing the backfill `INSERT`, since JSON shapes can drift between a component's early and current versions |
| 4 flows (Far away, Grieving, Panicky, Spiralling) currently save nothing — adding a save path is new behaviour, not just a migration | Low–Medium | Treat as a small net-new feature for those 4 flows specifically, scoped and tested like the rest, not assumed to be "just a migration" like the other 9 |
| `moment-writing.ts` and the AI-context pipeline currently read `user_tool_entries`; confirm `check_ins`' text fields give equivalent context before removing the old read path anywhere | Medium | Explicit review step before any old write path is deleted (Section 4, step 7) |
| Lonely's existing rows are mis-filed as `entry_type: 'journal'` — relabelling them changes what the Journal filter in History currently shows | Low | Call this out to actual users/stakeholders if any rely on seeing Lonely entries under "Journal" today; functionally this is a bug fix, but it is a visible behaviour change |
| No live production data was queried for this plan (no DB access from this environment) | — | Row-count estimates and migration batch sizing should be confirmed against real data before the production run, not assumed from code alone |

---

## Summary

The architecture decision (Section 1) is the one piece of real judgment in this plan — everything else follows mechanically once it's made. Recommend: extend `check_ins`, dual-write during migration, remove old paths only after verification, and treat the `user_tool_entries` sharing-consent gap (finding #3) as a priority fix in its own right, whether or not it's bundled with this work.

Waiting for approval before any schema change, migration, or code edit.
