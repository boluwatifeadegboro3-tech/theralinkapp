
# Plan: Today's Focus v3 + Theralink Notices v2 + Copy Dehyphenation

## Part 1 — Today's Focus: 40% anchor + 60% adaptive

**File: `src/lib/todaysFocusAnchor.ts`** (new)
Pure function `getTimeAnchor(date)` returning one of four anchors:
- 6–12: "Good morning. A good day to start with one small thing."
- 12–17: "Halfway through. How's the day sitting with you?"
- 17–24: "The day is winding down. Give yourself permission to let it."
- 0–6: "It's late. Whatever brought you here, you don't have to figure it out tonight."

**File: `supabase/functions/generate-todays-focus/index.ts`** (edit)
- Accept `time_band` in payload.
- Update system prompt to instruct the model: output an **adaptive extension** (≤25 words) that continues the anchor naturally based on life_context + recent check-ins + dominant mood/tags. Tone aware (grief, burnout, anxious, busy mind, etc.). Returns `{ extension, cta_label, cta_route }`.
- If life_context empty AND last-7d check-ins < 2 → return `{ extension: null }` so client renders anchor only.

**File: `src/components/dashboard/DailyFocusCard.tsx`** (edit)
- Render anchor (always visible, bold) + adaptive extension (lighter weight, second line) when present.
- CTA only when adaptive layer returned a route; otherwise no button (anchor stands alone).

**File: `src/hooks/useDailyFocus.ts`** (edit)
- Compute current time band client-side, pass to edge function.
- Re-fetch when band changes mid-day (e.g. user opens app in evening after morning generation).
- Cache key includes time band so each band gets its own daily entry.

**DB migration**: add `time_band TEXT` column to `daily_focus` so multiple per day are allowed (one per band).

## Part 2 — Theralink Notices: confidence thresholds + positive templates

**File: `src/hooks/useTheralinkNotices.ts`** (rewrite logic)

New gate function: a candidate notice only fires when ALL true:
1. Theme/tag/topic appears in **≥5 separate entries** (check-ins + journal entries combined where applicable).
2. Span between first and last occurrence **≥7 days**.
3. Meaningful signal: mood delta ≥1 over baseline, OR check-in frequency up ≥30%, OR escalating language (count of intensifier tags rising).
4. 48-hour cooldown after any risk_flag or check-in with mood ≤2 / stress ≥9.
5. 7-day cooldown on the same notice key for the user.
6. 14-day cooldown after dismissal (extend `theralink_notices_dismissed` query to filter by dismissed_at within 14d).
7. Max 1 notice per day (check most recent surfaced timestamp).

**Positive templates** added to candidate pool:
- Calm-after-journaling: if avg mood on journal days > non-journal days by ≥1 over 14d.
- Consistency uptick: ≥5 distinct check-in days this week vs ≤2 last week.
- Lighter language: dominant tag last week is "heavy" family, this week is "neutral/positive" family.
- Theme fading: prior 14d theme count vs current 7d count drops ≥50%.

**Problem templates** (kept, rephrased to brief):
- Theme weighing: "[theme] has come up in several of your entries lately. Is that still weighing on you?"
- Night-shift: most check-ins in last 7d after 9pm AND ≥30% increase over prior 7d.
- Week feels heavier: this-week avg mood ≥1 below prior-week avg, plus ≥5 check-ins.

**DB migration**: add `surfaced_at TIMESTAMPTZ` and `dismissed_at TIMESTAMPTZ` to `theralink_notices_dismissed`, plus a new `theralink_notices_surfaced` log table (id, user_id, notice_key, surfaced_at) to track the 7-day per-key cooldown and the 1-per-day cap.

**File: `src/components/dashboard/TheralinkNoticeCard.tsx`** (edit)
- Single-tap dismiss already exists; ensure dismiss writes `dismissed_at = now()`.
- No push notification surface — already dashboard-only, verify nothing in `usePushNotifications.ts` references notices (it doesn't, confirmed).

## Part 3 — Dehyphenation sweep

Scope: **UI copy only** in `.tsx`, `.ts` string literals that render to users, and all `src/i18n/locales/**/*.json` files (15 languages — apply pattern only in English; other locales keep their own rules).

Process:
1. Run `rg -n "check-in|check-ins|pre-session|between-session|well-being|self-care|step-by-step|day-to-day|real-time|on-board|on-boarding|log-in"` in `src/` and `supabase/functions/_shared/transactional-email-templates/`.
2. Replace per the user's mapping table. Disambiguate verb vs noun by surrounding context:
   - "check in" when preceded by "to/your/a quick/daily".
   - "check in" used as noun phrase like "your check in" (per user spec).
3. Exclude:
   - Identifiers, type names, route paths (`/check-in`, `/pre-session`), DB column names, query keys, CSS classes, test IDs, file names, import paths.
   - The site title en dash.
   - Non-English locale files.
4. Audit areas explicitly: Moments screens (6), Thera AI system prompts in `supabase/functions/support-chat`, Find Support, therapist dashboard, client dashboard, Focus Areas, Settings, onboarding, notifications, errors, tooltips, empty states.

Deliverable: at the end, a markdown list grouped by file with each replaced phrase and line number.

## Testing walkthrough (delivered with the ship message)

**Today's Focus**
1. As a user with `life_experiences = ['grief']`, open dashboard at 8am → anchor "Good morning…" + adaptive "Grief doesn't follow a schedule…" line.
2. Reopen at 1pm → midday anchor with grief-toned extension.
3. Reopen at 11pm → late anchor; CTA may suggest journal or evening ritual.
4. New user with no life_context and 0 check-ins → anchor only, no extension, no CTA.

**Theralink Notices**
1. Seed 5 check-ins across 8 days all tagged "work stress" → notice fires on next dashboard load.
2. Dismiss it → confirm it does not return for 14 days (manually advance via DB or test hook).
3. Trigger a risk_flag → confirm no notice appears for 48 hours regardless of pattern.
4. Seed pattern of 6 journal days with mood avg 7 vs 4 on non-journal days → positive "calmer after journaling" notice fires.

## Out of scope
- Visual restyle of cards (only content/logic changes).
- Translation of dehyphenated copy into other locales.
- New AI model selection.
