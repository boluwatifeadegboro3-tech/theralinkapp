

## Goal
Strengthen check-ins with the two highest-value clinical variables (sleep + energy) and make the therapist view session-aware, so each client's pre-session digest answers "what happened since we last met?"

## Scope — three additive changes

### 1. Capture sleep + energy on every check-in
Add two optional 1–5 fields to `check_ins`:
- `sleep_quality_int` (1 = very poor → 5 = excellent)
- `energy_level_int` (1 = depleted → 5 = energised)

Both nullable so historical rows stay valid and clients can skip on busy days.

**UI** — extend the existing conversational stepper in `CheckIn.tsx`:
- After Stress, two new compact 5-bucket emoji selectors (mirroring `EmojiMoodSelector` pattern): Sleep (😴 → 🌟) and Energy (🔋 empty → 🔋 full).
- Each step has a "Skip" link so the check-in stays under ~30 seconds.
- New components: `SleepQualitySelector.tsx`, `EnergyLevelSelector.tsx` in `src/components/checkin/`.

**Therapist surfaces** — extend (do not rebuild):
- `SessionSnapshotStrip` gains two cards: Avg Sleep, Avg Energy (last 7 days, color-coded same as mood/stress).
- `ClientDetailOverview` recent check-ins row appends `Sleep x/5 · Energy x/5` chips when present.
- `get_client_checkins_for_therapist` RPC returns the two new columns (signature change only).

### 2. Session linkage — tag every check-in with its "since last session" window
No new column on `check_ins` needed. Linkage is **derived at read time** from existing `therapist_client_video_sessions` (status `completed`, scheduled_at < check-in created_at).

New SQL helper `get_client_checkins_since_last_session(p_therapist_id, p_client_id)`:
- Finds the most recent completed session for that therapist↔client pair.
- Returns all check-ins with `created_at >= that session.scheduled_at` (or all check-ins if no prior session).
- Same audit-log write as the existing RPC.

Falls back gracefully for external clients and clients with no completed session yet ("Since you connected" instead of "Since last session").

### 3. Pre-Session Digest panel
New component `PreSessionDigest.tsx` mounted at the top of `ClientDetailOverview` (above the existing "Next Session" card, only shown when a next session exists OR when ≥3 check-ins have happened since last session).

Renders, derived purely from the new RPC + existing data:
- Header: **"Since last session — {N} days, {M} check-ins"**
- Avg Mood and Avg Stress (delta vs prior window, ▲/▼ arrow)
- Avg Sleep and Avg Energy (when data present)
- Top 3 feeling tags with counts (e.g. `anxious ×4 · tired ×3 · hopeful ×2`)
- "Notable reflections" — up to 3 reflection_text snippets from check-ins flagged as notable: mood ≤ 3, stress ≥ 8, OR reflection length ≥ 80 chars. Truncated to 140 chars with timestamp.
- Mini sparkline of mood across the window (reuse existing `MoodSparkline` from `src/components/dashboard`).
- One-line trend summary: "Mood improving · stress stable · sleep declining" computed from simple linear slope.

### Out of scope (explicitly)
- No copy-to-clipboard / PDF export of the digest yet — surface the data first, ship export later if therapists ask.
- No changes to client-facing reflection viewer.
- No new feeling tags, no severity-weighted scoring, no AI summarisation.
- No notification when a new digest is "ready" — therapist sees it the next time they open the client.

## Files to change

**New**
- `supabase/migrations/<ts>_checkin_sleep_energy_and_session_window.sql` — adds 2 columns + new RPC + updates existing RPC return signature
- `src/components/checkin/SleepQualitySelector.tsx`
- `src/components/checkin/EnergyLevelSelector.tsx`
- `src/components/therapist/PreSessionDigest.tsx`

**Edited**
- `src/pages/CheckIn.tsx` — two new stepper steps + skip handling + insert payload
- `src/components/checkin/index.ts` — export new selectors
- `src/components/therapist/SessionSnapshotStrip.tsx` — 2 extra cards
- `src/components/therapist/ClientDetailOverview.tsx` — mount `PreSessionDigest`, append sleep/energy to check-in rows
- `src/components/therapist/types.ts` — extend `CheckIn` type with the two new fields
- `src/i18n/locales/en/therapist.json` + `checkin.json` — new strings (other languages: English fallback for now, follow project's existing i18n pattern)

## Verification
- Submit a check-in → both new fields persist, stepper still finishes in <30s, skipping leaves them null.
- Old check-ins (null sleep/energy) render gracefully — no "NaN/5" badges.
- Open a client with ≥1 completed session → digest shows "Since last session — N days".
- Open a client with no completed session → digest shows "Since you connected".
- External client → digest hidden (existing "not on TheraLink" notice still shown).
- RLS unchanged: only the connected therapist sees the new fields, every read still hits `audit_logs`.

## Out of scope
- No design system changes, no new colors.
- No backend integrations (Apple Health / Oura / wearables) — manual self-report only, in line with the current "no biometrics" stance.
- No retroactive backfill — historical check-ins simply lack the two new fields.

