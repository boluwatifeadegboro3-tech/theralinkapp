
# TheraLink Vision Audit & Gap-Fill Plan

A single implementation plan covering all four requested areas. Structure per area: **Already exists** → **Partial** → **Missing** → **What we'll add**. Nothing existing is rewritten unless the gap forces it.

---

## Area 1 — Today's Focus (Client): Personal Wellbeing Coach

### Already exists
- `useDailyFocus` hook, `daily_focus` table, `generate-todays-focus` edge function (time-band aware).
- Simple rotation via `useTodaysFocus` + `TodayFocusCard` + `SuggestedFocusToday`.
- Focus areas, check-ins, mood/stress/sleep signals, tool completions in `user_tool_entries`.

### Gaps
- Recommendations are shortcuts to app features, not real-life actions.
- No completion / skip / save-for-later / swap.
- No learning loop — same suggestions can repeat.
- No mix of offline + digital actions, no "Right now / Later today / Tonight" structure.
- No library of evidence-based actions tagged by trigger (anxiety, burnout, low mood, overthinking, relationship stress, work stress, loneliness, grief, sleep, overwhelm…).

### What we'll add
1. **New table `focus_action_library`** — hundreds of curated actions with: `title`, `body`, `category` (real_life | habit | regulation | reflection | mindfulness | physical | social | rest | productivity | theralink_tool), `triggers[]`, `time_band[]` (right_now|later_today|tonight|morning|evening|any), `intensity`, `duration_min`, `evidence_tag`, `route?`, `weight`.
2. **New table `focus_recommendations`** — daily rows per user: 3 slots (right now / later today / tonight), status (`pending|completed|skipped|saved|replaced`), rating, action_id, evidence (why chosen).
3. **Rewrite `generate-todays-focus`** to:
   - Score candidate actions using recent check-ins (mood/stress/anxiety/sleep/energy), what-i'm-carrying, tags, time of day, day of week, therapy status, prior completions/skips, focus areas.
   - Enforce novelty (exclude items shown in last N days unless still highly relevant).
   - Mix ≥ 2 offline actions per day; only recommend a TheraLink tool when it's the best fit.
   - Return `{right_now, later_today, tonight}` with `reason` per item.
4. **Redesign `TodayFocusCard`** into a 3-slot action plan with Complete / Skip / Swap / Save controls; completion writes to `focus_recommendations` + fires memory extraction to influence future scoring.
5. **Seed** ~250 actions across the categories above (migration seed).
6. **Learning loop**: nightly (or on-completion) update per-user weights on `(category, trigger)` from completion vs skip signals; store in `user_intelligence_profile.focus_weights`.

---

## Area 2 — Client Wellbeing Loop Gap-Fill

Loop: Observe → Understand → Guide → Measure → Adapt.

### Already exists
- Observe: check-ins (mood/stress/anxiety/energy/sleep tags), journal, reflections, goals, tool entries, spiral sessions, chat, session attendance, `captured_moments`, `risk_flags`.
- Understand: `patternAnalysis`, `useAIInsights`, `pattern_reflections`, `check_in_themes`, mood trend.
- Guide: Suggested Focus Today, adaptive prompts, moment pages (Overwhelmed, Spiralling, Grief…).
- Measure: Growth page (`Progress.tsx`), `WeeklyProgressSummary`, `WeeklyRecap`, streaks.
- Adapt: `user_intelligence_profile`, `user_memory_facts`, focus areas.

### Gaps
- **Observe**: motivation isn't explicitly captured; social/loneliness signal weak.
- **Understand**: no burnout composite score; no social-withdrawal detector; no protective-factors surface; life-event detection lives only in memory extraction.
- **Guide**: recommendations aren't consistently annotated with "why".
- **Measure**: no unified wellbeing index visible to the user; sleep improvement view is thin.
- **Adapt**: Thera doesn't reliably reference recent What-I'm-Carrying / today's focus / last session in openers.

### What we'll add
1. **Signal fill-ins**: add `motivation_int` + optional `social_int` to check-in schema (nullable, non-breaking). Add taxonomy tags for loneliness, isolation, connection.
2. **New view `wellbeing_signals_daily`** materializing per-day mood/stress/anxiety/sleep/energy/motivation/social averages + rolling 7/30d z-scores.
3. **Pattern engine additions** in `patternAnalysis.ts`:
   - `detectBurnout` (stress↑ + sleep↓ + motivation↓ for ≥ 10 days).
   - `detectSocialWithdrawal` (loneliness tags + drop in social score + fewer reflections mentioning people).
   - `detectImprovement` (sustained positive delta) and `detectProtectiveFactors` (recurring positive coping/relationships).
   - Persist into `ai_insights` with evidence + severity.
4. **"Why this?" evidence line** on every guide surface (Today's Focus, Suggested Focus, Thera openers, nudges).
5. **Wellbeing Index** (0–100 composite) shown on Growth + dashboard mini-card, with 30-day sparkline; formula documented in-code and in a `mem://features/wellbeing-index` memory.
6. **Memory-aware Thera opener**: on chat init, edge function reads last check-in, active what-i'm-carrying, today's focus completions, last session summary, and injects a warm, specific opener — never a blank prompt.
7. **What-I'm-Carrying propagation audit**: verify update path fires cache invalidations for Today's Focus, Suggested Focus, Thera opener, notifications, dashboard; add missing invalidations.

---

## Area 3 — Therapist Experience Upgrade

### Already exists
- Command Center architecture, ClientsTab, TodaysFocusPanel, `SessionPrepPreview` (Pre-Session Digest), `pre_session_digests` table, `TherapistClient` view.
- Weekly recap infra (`weekly_recaps`, `useWeeklyRecap`), external clients, homework/assignments, video sessions, notes.
- Alerts count, deterioration logic (per memory), `useTherapistSuggestions`.

### Gaps
- **Pre-session digest** is on-demand — no 30-minute-before push notification and no "briefing ready" deep-link.
- No **Sunday therapist weekly digest email** across full caseload.
- No proactive **meaningful-change insights feed** on therapist home ("Sarah journaling more this week" etc.).
- Dashboard doesn't answer "what matters today?" in one glance — several signals live in separate tabs.
- AI insights don't always ship **evidence** (which activities produced them).
- Notification hygiene: mixed valuable + engagement notifications.

### What we'll add
1. **Scheduled push: session digest ready (T-30 min)**:
   - New pg_cron job `enqueue_pre_session_digest_pushes` running every 5 min.
   - Ensures digest is generated (calls existing digest generator), then pushes via existing push infra with deep-link to `/therapist/client/:id?tab=digest`.
   - Dedupe per session in `theralink_notices_surfaced`.
2. **Sunday therapist weekly digest email**:
   - Edge function `send-therapist-weekly-digest` (uses email queue + templates).
   - pg_cron weekly Sunday 08:00 therapist local tz (fallback UTC 08:00).
   - Composes per-client blurbs from `weekly_recaps` + check-in/journal/homework aggregates.
3. **Therapist "Today" home upgrade**:
   - New `TherapistTodayHero` on Home showing: today's sessions, briefings ready, clients needing attention, unread, homework awaiting review, pending requests, and a **Meaningful Changes** feed (produced by a new function `compute-client-change-insights`, stored in `ai_insights` with `subject_client_id`).
   - Reuse `TodaysFocusPanel` where appropriate; add "Meaningful Changes" section above it.
4. **Evidence on every AI insight**:
   - Extend `ai_insights` with `evidence_json` (activity ids + snippets + date range) — additive column.
   - Update insight generators to populate it; UI shows an inline "See evidence" chip.
5. **Notification policy audit**:
   - Classify each notifier as `value` or `engagement`; disable/relabel engagement-only ones; add a therapist-side preference `notify_only_value=true` default.

---

## Area 4 — Founder View Restructure (name kept as "Founder")

### Already exists
- Some founder analytics utilities in `src/lib/founder/`.

### Gaps
- No unified Founder navigation with the 12 sections in the brief.
- No Founder AI morning briefing.
- No Safety Center, Product Insights, System Health, Support, Notifications hubs consolidated.

### What we'll add
1. **New `/founder` shell** with left nav (or top nav) sections:
   Overview · Growth · Community & Wellbeing · Therapists · Users · Safety · Analytics · Product Insights · Support · Notifications · System · Revenue · Founder AI.
2. **Overview page** — platform health + wellbeing snapshot + AI overview + therapist activity cards. All numbers come from server RPCs / views — no client-side data leaks; strictly aggregate for wellbeing.
3. **Section pages** — each initially a functional MVP wired to real queries; empty states OK where no data yet (Revenue).
4. **Founder AI briefing**:
   - Edge function `generate-founder-briefing` (daily pg_cron 07:00 UTC) writing to new `founder_briefings` table (admin-only RLS).
   - Uses Lovable AI (Gemini) to summarize deltas from the last 24h + 7d and produce prioritized recommendations with evidence.
   - Rendered on the Overview page and Founder AI page.
5. **Access control**: all Founder routes/pages gated by `has_role(auth.uid(),'admin')`; all RPCs SECURITY DEFINER with the same check.
6. **No user privacy regressions**: Users section shows profile/subscription/flags but never journals/reflections/messages unless an explicit support-authorization flag is enabled per user (deferred; UI stub only).

---

## Cross-cutting technical notes
- All new tables include GRANTs + RLS in the same migration.
- All new edge functions: CORS, JWT validation, Zod input validation, use existing email queue where relevant, deployed after change.
- Reuse: `useDashboardData`, existing push + email infra, `ai_insights`, `weekly_recaps`, memory extractor.
- Design tokens preserved (Forest Green, 0.75rem radius, clinical minimal).

---

## Phasing (suggested execution order)

**Phase 1 — Today's Focus redesign (Area 1)**
Library table + seed → generator rewrite → 3-slot card + completion controls → learning loop.

**Phase 2 — Therapist high-impact wins (Area 3, subset)**
T-30 pre-session digest push + Sunday weekly email + Meaningful Changes feed + evidence on insights.

**Phase 3 — Client loop gap-fill (Area 2)**
Signals (motivation/social) + wellbeing index + pattern detectors + memory-aware Thera opener + carrying-propagation audit.

**Phase 4 — Founder restructure (Area 4)**
Shell + Overview + Safety + Product Insights + System + Founder AI briefing.

Each phase ships independently; nothing existing is removed. After phase completion I'll verify with a targeted browser check + query the relevant tables to confirm data flows end-to-end.
