# Theralink — Master Implementation Roadmap

Status: **proposal for approval**. Nothing in this document has been implemented. No code, schema, grants, or production data have changed since `THERALINK_NEXT_STEPS.md`. This roadmap consolidates the original Product Audit, the Moments plan, the privacy review, and the 23 priorities you've since added, into one classified, sequenced plan.

**Classification legend**
**A** — already implemented and verified. **B** — partially implemented, needs improvement. **C** — broken, needs a fix. **D** — missing, needs building. **E** — needs a product/clinical/legal/security decision before implementation.

**How this document was built:** every item below is grounded in either (a) this session's prior, already-completed and verified work (159 previously completed tasks spanning auth, crisis flows, RLS, admin/therapist consoles, i18n, design tokens — cited by area, not re-derived from scratch), (b) the two prior investigations (Product Audit, privacy review), or (c) fresh code/migration verification done for this document specifically. Where something genuinely requires infrastructure I don't have access to from this environment (live load testing, backup-restore drills, legal determination, clinical sign-off), it's classified **E** and says so plainly rather than being asserted as verified.

---

## The Moments product definition — resolved

You asked this to be settled carefully, not left ambiguous. **Decision: one feature, not two.** The 13 existing acute-support screens stay exactly as they are — same entry points, same exercises, same pacing, same names on the grid. What changes is invisible to the person using them: each flow's existing save step starts writing into the unified `check_ins` structure (Section "Moments" below) instead of its current scattered table, and gains the option — not a requirement — to capture a trigger alongside what it already asks for. The reflective capture-and-understand layer (revisit, patterns, progress) is built *on top of* the acute-support flows, not as a competing second "Moments." This is what `THERALINK_MOMENTS_IMPLEMENTATION_PLAN.md` already proposed; restating it here because you asked for the reasoning in one place: the 13 flows are the proven, working intervention layer (keep it); the audit's gap was never "the interventions are wrong," it was "what gets saved, and whether it can be looked back on" — a storage and retrieval problem, not a redesign problem. Nothing here turns Moments into a mood tracker — mood tracking is Quick Check-in's job, Moments stays about a specific acute moment and what helped with it.

---

## PHASE 1 — Privacy remediation (sequencing unchanged: first, before or alongside anything that touches the same tables)

Already fully specified in `THERALINK_NEXT_STEPS.md` Part 1. Not re-derived here. Classification: **C** (broken — live gap) for the `generate-session-prep` filter and **D** (missing) for the new `is_shared_with_therapist` column and Settings toggle. **D** for `founder_activity_feed`'s role-based auth + audit logging.

One addition from this pass, answering your new instruction to "test that unauthorised access is blocked" rather than assume it: the acceptance criteria below are now explicit and must all be demonstrated, not just coded —

| Acceptance criterion | How it's demonstrated |
| --- | --- |
| A client with the new sharing toggle off never has `user_tool_entries` content appear in Session Prep | Integration test: seed a client with `is_shared_with_therapist = false` tool entries, call `generate-session-prep` as their connected therapist, assert the entries are absent from the response |
| A client with it on does see their entries included | Same test, inverted flag, assert presence |
| A therapist with no active connection to a client gets nothing, for any of the three functions | Test calling each function/RPC with a non-connected therapist id, assert 403/empty/exception |
| `founder_activity_feed` is unreachable by a non-admin-role account | Test calling it as a regular authenticated user, assert `Unauthorized` |
| Every call to the two therapist-facing functions produces an `audit_logs` row | Test asserting a row exists with the right `table_name`/`operation` after each call |
| Existing `check_ins`/`reflections`/`captured_moments` sharing behaviour is unchanged | Regression test: re-run the existing (pre-change) expected behaviour for those three and confirm no diff |

---

## PHASE 2 — Moments implementation

Already fully specified in `THERALINK_MOMENTS_IMPLEMENTATION_PLAN.md`. Classification: **D** for the 4 silent flows' save path, **C** for Lonely's mis-filed `entry_type`, **B** for the other 8 flows (they save, just not consistently or revisitably), **D** for History's Moments filter and the trigger field.

New from this pass — you asked explicitly whether the unified structure supports *every* required field, flow, integration and permission before final sign-off. Re-verified against the full requirement list in your latest message:

| Requirement | Supported by the `check_ins` approach? |
| --- | --- |
| All 13 flows save consistently | Yes — Section 3a of the Moments plan maps every flow to one target shape |
| Explicit emotion + trigger capture | Yes — `mood_int`/`feeling_tags` (existing) + `trigger_text`/`trigger_tags` (new, 2 of the 3 new columns) |
| Reflection: thoughts, reactions, what helped | Yes — `reflection`/`reflection_text`/`helped_response` (all existing columns, no new ones needed) |
| Revisit through History | Yes, once History gains the `entry_type = 'moment'` filter (new UI work, not a data-model gap) |
| Feed Progress Insights / pattern detection | Yes — `check_ins` is already a direct `progress-insights` source; no function change required for it to pick up new rows |
| Client-controlled, consistent sharing | Yes — `is_shared_with_therapist`, already correctly enforced everywhere `check_ins` is read (unlike `user_tool_entries` today) |
| `captured_moments` stays compatible with session prep | Yes — explicitly not touched by this migration; Overwhelmed's historical rows stay in place and keep being read by `generate-session-prep` exactly as today, for the duration of the dual-write period and after |
| Preserve existing records | Yes — dual-write, additive backfill, nothing deleted (plan Section 4) |
| Rollback | Yes — batch-tagged backfill rows, reversible schema addition (plan Section 4, step 6) |

No gap found. The plan stands as the approach; nothing in this review changes it beyond the sequencing note already added in `THERALINK_NEXT_STEPS.md` (Phase 1 privacy fix ships first or alongside).

---

## PHASE 3 — Connect the platform (Priorities 4, 5, 6, 7 — AI, Toolkits, Library, Integration)

### AI and data integration (Priority 4)

| Area | Classification | Finding |
| --- | --- | --- |
| Thera chat / `progress-insights` already draw only from what a person wrote, never inventing facts | **A** | Verified in the original audit's Integration section; `user_memory_facts` extraction is scoped and auditable; this discipline is a precondition for everything below, not something this roadmap needs to rebuild |
| `progress-insights` consuming unified Moments data | **B → A after Phase 2** | No function change required (confirmed above); becomes fully correct once Phase 2 ships, since it already reads `check_ins` directly |
| AI only using info the client authorised for that purpose | **C, same root cause as Phase 1** | `generate-session-prep`'s AI summary is generated from the same unfiltered `user_tool_entries` pull; fixing Phase 1's data access fixes this for free — no separate AI-layer change needed |
| Moment → Toolkit/Library recommendation driven by actual content, not a static pool | **D** | Confirmed in the original audit: `MomentReflection.tsx`'s `ACTION_POOLS` are hardcoded per moment type. Recommend a **rules-based** upgrade first (e.g., match `moment_type` + presence of `trigger_text` keywords against a small lookup table of Toolkit situational groups and Library topics), not an AI-generated recommendation — matches your explicit instruction not to introduce AI complexity where rules suffice, and avoids the clinical-claims review that a generative recommendation would require |
| No unsupported clinical claims | **A, with one process gap (see Priority 6)** | Existing AI prompts are scoped to reflect-back, not diagnose; the real gap is upstream, in Library content review process, not in AI behaviour |

### Toolkits (Priority 5)

| Item | Classification | Finding / approach |
| --- | --- | --- |
| All 34 exercises functional | **A** | Confirmed reachable and wired in the original audit; not re-tested line-by-line in this pass, scoped into Phase 5 testing |
| Save/bookmark | **D** | No mechanism exists today for the 34 ad-hoc exercises. **Reuse `user_module_bookmarks`'s existing shape** rather than building a parallel system — add a nullable `tool_type text` alongside its existing `module_id`, so one bookmarks table serves both Track modules and ad-hoc exercises. This directly answers your instruction not to silently decide this without flagging it: **it does require schema work**, but it's additive to an existing table, not a new system. |
| Helpfulness feedback | **D**, same answer | Reuse `module_feedback`'s shape the same way. |
| `completed_at` consistency | **B** | Only 1 of 34 components sets it today (confirmed in the original audit); fix is mechanical — add the write to each component's save call, no schema change needed (`completed_at` already exists on `user_tool_entries`) |
| Sleep difficulties / Rejection categories | **D** | Confirmed no coverage exists. New `useNeedGroups()` entries + at minimum 1-2 new exercise components each — scoped as content/component work, not infrastructure |
| `GuidedWorksheet.tsx` | **E** | Needs your decision: wire it into `useToolSections.tsx` (if its content is still relevant) or delete it (if superseded). Not decided unilaterally per your standing instruction on removing functionality. |
| Toolkit completion → optional Moments reflection | **D** | New, small: on exercise completion, offer a one-tap "turn this into a Moment reflection" that writes a `check_ins` row with `moment_type: null`, `entry_type: 'moment'`, sourced from the exercise's own save data — reuses Phase 2's new shape rather than inventing a second one |
| Toolkit privacy remediation doesn't break functionality | **To be verified by Phase 1's own test suite** | The `is_shared_with_therapist` addition to `user_tool_entries` is additive and defaults to a value that changes *visibility to therapists*, not *save/retrieve behaviour for the client themselves* — client-side save/load paths are unaffected by construction, but this is asserted here and must be confirmed by Phase 1's regression tests, not assumed |

### Library (Priority 6)

| Item | Classification | Finding |
| --- | --- | --- |
| `resources` table suitability | **Resolved this pass: not suitable, confirmed** | Freshly verified: `resources` is read only by `CrisisEscalation.tsx` and `GetHelp.tsx` — it is the crisis-line/support-directory table, exactly as the original audit suspected, not educational content. **A new table is needed for Library guides** (e.g. `library_guides` with category/topic columns, or promote the existing `LIBRARY_GUIDES` static config into a real table) |
| 8 guides, no categories/bookmarks/recently-viewed | **D** | Confirmed unchanged from the original audit |
| Content expansion (7 named topics) | **E, partially** | Writing new guides is content work requiring the clinical-review process below, not something to schedule as a pure engineering task |
| Clinical review process for new content | **E — requires your decision on process, not mine to design** | No review gate currently exists in the codebase for the 8 guides (they carry references + a disclaimer, no reviewer sign-off field). Recommend: add a `reviewed_by`/`reviewed_at` pair to the new guides table and a publish gate that blocks an unreviewed guide from appearing — the *mechanism* is engineering work (**D**), but *who* reviews and what the bar is remains a decision for you and whoever holds clinical authority for the product |
| Library ↔ Moments/Toolkits connection | **D**, covered under Priority 7 below | |

### Connect the whole experience (Priority 7)

Status by link in the loop (original audit's integration diagram, re-confirmed, nothing changed since):

| Link | Status |
| --- | --- |
| Moment → History (revisit) | **D**, Phase 2 |
| Moment → Progress Insights | **B → A**, Phase 2 (no function change needed, confirmed above) |
| Library → Toolkit (`tryIt`) | **A** — already works |
| Moment → Toolkit (reflection step) | **B** — exists, static not content-driven (Priority 4) |
| Moment → Library | **D** — no link exists either direction |
| Toolkit → Moments reflection | **D** — Priority 5 |
| Toolkit → Library | **D** — no link exists |
| Share with therapist (when chosen) | **B → A after Phase 1** |

Recommended build order within this phase: rules-based Moment→Toolkit/Library recommendation first (Priority 4, smallest and most reusable piece), then Toolkit→Moments reflection (Priority 5), then Toolkit↔Library cross-links — each is independently shippable and testable, none blocks the others.

---

## PHASE 4 — History, Progress, Dashboard, Mobile (Priorities 3, 8)

| Item | Classification | Finding |
| --- | --- | --- |
| History shows all 13 Moment types | **C**, Phase 2 | Already specified |
| Chronological ordering across Journal/Check-in/Moments | **A** | `History.tsx` already day-groups and sorts a mixed `Row[]` correctly by `created_at`; adding a 4th category doesn't change this logic, confirmed by reading the component's existing sort/group code in the original audit pass |
| Progress Insights reads all sources post-migration | **B → A after Phase 2** | No change needed, per above |
| No moment type invisible to pattern detection | **C → fixed by Phase 2** | |
| Preserve Patterns/Going well/What's changing/What helps sections | **A** | Confirmed existing, unchanged by this roadmap — no item here proposes touching `Growth.tsx`'s four-section structure |
| Evidence threshold (2+ dated mentions) preserved | **A** | Existing `progress-insights` rule, not weakened by anything in this plan |
| Dashboard duplication (Check-in/Moments/Journal) | **B → resolves naturally once Phase 2 ships** | Confirmed in the original audit: this is a data-model symptom, not a separate UI bug — no dashboard redesign is proposed; once all three write through the same `check_ins` shape, the existing "Right Now" section's proximity already reads as coherent without visual changes |
| Today's Focus preserved | **A** | Not touched by anything in this roadmap |
| Mobile | **E — needs dedicated testing pass, not asserted here** | No systematic mobile verification has been done this session for Moments/History/Toolkit/Library specifically; scoped into Phase 7 (testing) below rather than assumed fine |

---

## PHASE 5 — Therapist experience (Priority 9)

| Item | Classification |
| --- | --- |
| Session prep uses authorised info only | **C → fixed by Phase 1** |
| Existing console functionality preserved | **A** — this roadmap proposes no changes to `TherapistWorkspace`, assignments, group moderation, or the therapist directory; Phase 1/2 changes are additive to data the console already reads |
| Client records displayed accurately | **A**, unaffected by this roadmap |
| Client-controlled sharing + access restrictions | **C → D → fixed by Phase 1** |
| Unified data structure doesn't break therapist workflows | **To be verified by Phase 2's regression tests**, specifically: Session Prep's output format, Clients tab's check-in count, any component reading `check_ins.entry_type` that assumes only `'check_in'`/`'journal'` exist today |

---

## PHASE 6 — Clinical safety (Priority 10)

| Item | Classification |
| --- | --- |
| Crisis detection / risk flags / spiral sessions / therapist notification | **A** — already hardened this session (PR #303 fixed a real gap: Thera chat crisis language wasn't writing to `risk_flags`; the `notify_therapist_of_risk_flag` trigger fires on any insert regardless of source). Nothing in this roadmap touches `spiral_sessions`, `risk_flags`, or their triggers. |
| AI non-diagnosis discipline | **A**, per Priority 4 |
| Library clinical review | **E**, per Priority 6 |
| Error/edge-case states (interrupted, duplicate, missing-data submissions) | **E — needs dedicated testing, not asserted** | Scoped into Phase 7 |
| No continuous-monitoring claims introduced | **A by design** — nothing in this roadmap adds a monitoring claim; worth one copy check in Phase 7 confirming Session Prep's UI doesn't imply real-time oversight it doesn't provide |

---

## PHASE 7 — Testing, mobile, and release readiness (Priorities 11, 12, 22, 23)

This phase is where "code exists" gets converted into "acceptance criteria demonstrated," per your explicit instruction not to mark anything complete without that. Structure:

1. **Automated tests** for every new/changed piece (Phase 1's table above, plus a Vitest suite per Moments flow confirming the correct `check_ins` row shape).
2. **The three end-to-end journeys you specified** (client, therapist, system) run as scripted, repeatable Playwright scenarios, not ad hoc clicking — reusing this session's existing harness infrastructure (`src/test/`, the fake-auth + Supabase shim built earlier) rather than a new framework.
3. **Mobile pass**: every changed screen (the 13 Moment flows' save step, History's new filter, Toolkit save/bookmark buttons, Library if built) checked at a phone viewport, specifically for the new UI elements this roadmap adds — not a full-app mobile re-audit, which is out of scope creep beyond what changed.
4. **Migration + rollback drill**: run Phase 2's dry-run step (plan Section 4.5) against a staging copy, verify row counts, verify the rollback script, before touching anything else.
5. **Report format**, produced once implementation is actually complete, exactly as you specified: files changed, migrations run, tests passed/failed, functionality preserved, unresolved issues, rollback instructions. Not produced yet — there's nothing to report until Phases 1-2 ship.

---

## PHASE 8 — Platform and operational priorities (13–21)

These are new ground for this session — not covered by any prior audit — so each gets its own verified finding rather than a one-line guess.

### 13. Authentication and account management

| Sub-item | Classification | Finding |
| --- | --- | --- |
| Registration, onboarding, login/logout, session expiry, 2FA | **A** | Extensively hardened earlier this session (back-button/onboarding gating fix, 2FA sign-out hang fix, session-aware auth routing per `AGENTS.md`'s own architecture rules) — not re-litigated here |
| Password reset / account recovery | **A** | `ResetPassword.tsx` exists with PKCE + legacy hash-link handling, reviewed earlier this session during the zod v4 migration |
| Role separation (therapist/client), role-based permissions | **A** | `has_role()`, `user_roles` table, and the extensive RLS sweep (526 policies) all key off this; admin demotion/promotion flows already hardened (task: "Immediately revoke therapist console access on role demotion") |
| Account suspension/reactivation | **B** | Moderation state exists (`current_user_moderation_state`, `admin_set_user_moderation`) for circle-level strikes; a full account-level suspend/reactivate flow distinct from moderation wasn't found and isn't confirmed to exist — flagging as needing a direct check before assuming coverage |
| Account deletion — client-side | **E — needs direct verification, not asserted** | A therapist-side deletion UI (`TherapistDeleteAccountCard.tsx`) was found; no equivalently-named client-side component was found in this pass. Given the earlier-confirmed `cleanup_user_data()` function exists and is thorough, the backend capability likely exists — but whether a *client* can self-trigger it from Settings needs a direct, dedicated check before this item can be marked A or C. Not guessed here. |
| Prevention of account enumeration / brute force / session misuse | **E** | Not verified in this pass — requires either reading Supabase Auth's own rate-limiting configuration (not in this repo's code, it's platform-level Supabase config) or a dedicated security test; can't be confirmed from source code alone |

### 14. Notifications, background jobs, automations

| Sub-item | Classification | Finding |
| --- | --- | --- |
| Scheduled jobs inventory | **A (inventoried)** | 12 `pg_cron` schedules confirmed: circle pre-start/session reminders, daily check-in reminder, daily quotes (+ a 5-min variant), wellbeing reminders (5-min + hourly variants), streak reminder, weekly therapist review, morning/midday/night wellness nudges |
| Idempotent retry handling | **A for at least one path** | This session already wrote an "idempotent notification-cron retry migration" (completed task) — the general pattern exists; not every one of the 12 jobs was re-verified against it in this pass |
| Duplicate schedule risk | **B** | Noted during this pass: `send-daily-quotes` and `send-daily-quotes-every-5-min` are two separate schedules with overlapping-sounding names, as are the two wellbeing-reminder variants — worth a direct check that these are intentionally different (e.g., a dispatch queue processor running every 5 min feeding a once-daily logical send) rather than accidental duplication, before assuming either is correct |
| DB triggers | **A (inventoried)** | 81 `CREATE TRIGGER` statements found; the crisis-notification trigger (Phase 6) is the highest-stakes one and is confirmed correct. The full 81 weren't individually re-verified in this pass — that would be its own substantial audit, flagged as future work if you want it, not assumed complete here |
| Respect user notification preferences | **A** | `notification_preferences` table + `useNotificationPreferences`-style wiring confirmed to exist from earlier session work on messaging quiet-hours (task: "therapist-configurable messaging do not disturb hours") |
| No continuous-monitoring implication in reminder copy | **E** | Not specifically re-read for this pass; worth one content check alongside Phase 6's similar check |

### 15. Performance and scalability

| Sub-item | Classification | Finding |
| --- | --- | --- |
| Rate limiting | **B** | `checkRateLimit` is used in 38 of 99 edge functions (confirmed count). Not every function needs it (some are read-only, low-cost, or already gated by RLS), but the 61 without it haven't been individually triaged for whether they should have it — flagged, not fixed |
| Indexes on hot query paths | **A for the tables this roadmap touches** | `check_ins` has 4 targeted indexes (confirmed in the privacy review); `user_tool_entries` has none beyond its primary key — worth adding `(user_id, created_at)` as part of Phase 1/2's migration work, since it's the same table already being touched |
| Query performance under real load, concurrent users, AI response times/costs | **E** | Cannot be measured from static code in this environment — requires either a load-testing tool against a staging environment or production telemetry, neither available here. Flagged honestly as unverifiable from this environment rather than guessed at. |
| Pagination | **A** | `History.tsx` already paginates (`INITIAL_PAGE`/`PAGE_SIZE`/`DB_FETCH_BATCH` constants, confirmed during the original audit read) |

### 16. Accessibility and usability

| Sub-item | Classification | Finding |
| --- | --- | --- |
| Lint-level a11y coverage | **A** | `eslint-plugin-jsx-a11y` active (165 findings currently known and tracked from this session's eslint-10 work — not zero, but monitored, not silently ignored) |
| Automated a11y testing (axe, jsx-dom matchers) | **D** | Zero tests use `axe`/`toHaveNoViolations` — no automated accessibility regression coverage exists today, confirmed this pass |
| Loading indicator consistency | **A** | `AGENTS.md`'s own architecture rule enforces SplashScreen/BrandLoader only, with a test failing on any reintroduced spinner |
| WCAG 2.2 AA as a formal target | **E** | No existing commitment to this specific standard found in the codebase; adopting it is a product decision, and a full conformance audit is a dedicated project, not a side effect of Phases 1-7 |
| Crisis pathway accessibility specifically | **B** | Reasonably prioritized in design (large tap targets, clear tiles per the original audit's dashboard review) but not formally tested against a screen reader |

### 17. Monitoring, backups, disaster recovery

| Sub-item | Classification | Finding |
| --- | --- | --- |
| Client-side error capture | **A** | `logClientError.ts` confirmed — writes to a `client_errors` table, filters out bot traffic and known-benign errors (share-sheet cancellation, stale-chunk reloads) |
| External APM/error-monitoring service (Sentry etc.) | **D** | None found in `package.json` or anywhere in the codebase — errors are self-logged to the database only, with no alerting/paging layer on top |
| Database backups, retention, restore verification, disaster recovery | **E — entirely outside this environment's visibility** | Supabase manages backups at the platform/infrastructure level, not in this repository's code. This cannot be verified, let alone fixed, from a code-reading pass — it requires direct access to the Supabase project's dashboard/settings and a real restore drill. Flagged for you to check directly in Supabase, not something I can audit here. |
| Logs excluding sensitive content | **B** | `logClientError.ts` logs error *messages*, not entry content, which is the right instinct — but this wasn't verified against every `console.error`/logging call across ~99 edge functions in this pass; a targeted grep for logging calls that might include `entry_data`/`free_text`/`reflection_text` verbatim is recommended before considering this fully closed |

### 18. Data protection and regulatory readiness

| Sub-item | Classification | Finding |
| --- | --- | --- |
| Public ICO registration disclosure | **A** | `VITE_ICO_REGISTRATION_NUMBER` confirmed exposed client-side — correct, since this is a legally-required public disclosure, not a secret |
| Privacy policy, data processing agreement, DPIA-adjacent pages | **A (pages exist)** | `PrivacyPolicy.tsx`, `DataProcessingAgreement.tsx`, `DPIA.tsx`, `SafeguardingPolicy.tsx`, `AcceptableUsePolicy.tsx` all exist as routed pages — content accuracy and legal sufficiency not reviewed here (that's the "requires qualified review" point below) |
| Formal UK GDPR / DPA 2018 compliance determination, DPIA requirement assessment | **E — explicitly not something I can certify** | I can confirm technical controls exist (consent flags, RLS, deletion function, data-export-adjacent pages); I cannot and should not represent that these technical controls add up to legal compliance. That determination needs a qualified data-protection professional, and this roadmap should not be read as providing it. |

### 19. Third-party integrations

Full inventory, confirmed this pass via every `Deno.env.get()` call across all edge functions:

| Service | Purpose | What's sent |
| --- | --- | --- |
| Supabase | DB, auth, storage, edge functions | Everything — the platform itself |
| Lovable AI gateway (`LOVABLE_API_KEY`) | AI model calls (Thera chat, progress-insights, memory extraction, session prep summaries) | User-written text, scoped per function as audited above |
| Resend (`RESEND_API_KEY`) | Transactional email | Email address, templated content, no entry content beyond what a given email template needs |
| Stripe (`STRIPE_SECRET_KEY`/webhook secret) | Therapist subscription billing | Payment/subscription data only — not client mental-health content |
| Web Push (VAPID keys) | Browser push notifications | Notification text (titles/short bodies), not full entry content |
| ElevenLabs (`ELEVENLABS_API_KEY`) | Voice/audio (TTS, likely for the audio capture feature) | Text to synthesize |
| Google OAuth | Therapist calendar-adjacent integration | OAuth tokens, scoped per Google's consent screen |
| Zoom OAuth | Video session scheduling | OAuth tokens |

**Secret handling:** confirmed no server-side secret (any of the above API keys) appears in any client-side (`VITE_*`) environment variable — only the Supabase anon/publishable key and the public ICO number are client-exposed, both correctly so. **No exposed-secret finding from this pass.**

**What happens when a service is unavailable:** spot-checked `generate-session-prep` (returns a 500 with a clear error if `LOVABLE_API_KEY` is missing) and the email queue (has an explicit `RAISE NOTICE`-and-skip fallback if a vault secret is missing, confirmed in the cron-schedule migration read this pass) — both fail gracefully rather than silently. Not every one of the 8 integrations was checked for this; flagged as a worthwhile but separate small audit if you want full coverage.

### 20. Database integrity and dependency mapping

This priority's instruction — "search the complete repository before declaring a dependency obsolete" — is exactly the discipline already applied to every table this roadmap proposes touching:

| Table | Dependency map already produced |
| --- | --- |
| `check_ins` | Full consumer list in the Moments plan and this roadmap's Phase 2/4 sections: `History.tsx`, `progress-insights`, `generate-session-prep`, `admin_view_user_checkins`, `QuickCheckInCard.tsx`, `CheckInFlow.tsx`, the 2 Moment flows already writing here, plus 3 RLS policies and 4 indexes, all enumerated |
| `user_tool_entries` | Full consumer list in the privacy review: 2 therapist-facing functions, `moment-writing.ts`'s AI-context helper, `cleanup_user_data()`, 2 founder-analytics functions, 7 Moment flows, 23-of-34 Toolkit components |
| `captured_moments` | `generate-session-prep`, `Memory.tsx`, `Overwhelmed.tsx`, 1 RLS policy pair |

No table this roadmap proposes modifying is being treated as "probably unused" without this kind of direct verification — that standard is already met for everything in Phases 1-2. It has **not** yet been applied to the full 130+-table schema as a blanket exercise, because that's a large, separate undertaking (**E — scope decision needed**: do you want a full platform-wide dependency map as its own deliverable, independent of what Phases 1-2 already need?).

### 21. Code quality and maintainability

| Sub-item | Classification | Finding |
| --- | --- | --- |
| Dependency currency | **A** | Extensively addressed this session: eslint 10, react-hooks-v7, React 19, zod v4 all shipped; esbuild/deepmerge chain confirmed still genuinely blocked upstream, not neglected |
| Test coverage | **B** | 53 frontend test files exist; 0 edge-function tests (a known, previously-acknowledged gap — every edge-function PR this session has carried this caveat explicitly rather than claiming false coverage) |
| CI pipeline | **A** | `.github/workflows/ci.yml` exists and gates every PR (confirmed by this session's own extensive use of it) |
| Duplicate/unused functionality | **B** | This roadmap itself found and will resolve one concrete instance (`GuidedWorksheet.tsx`, Priority 5) in the course of its own work; no separate blanket dead-code sweep is proposed, per your instruction not to refactor for its own sake |
| Build/deploy reliability | **A** | Demonstrated repeatedly this session — every PR's `verify` check (tsc, lint, vitest, build) has been the actual gate for merging, not a formality |

---

## Sequencing summary

```
Phase 1 (Privacy)  ──┬──► Phase 2 (Moments) ──► Phase 4 (History/Progress/Dashboard)
                     │                     └──► Phase 5 (Therapist)
                     │
                     └────────────────────────► Phase 3 (AI/Toolkits/Library/Connect) [independent, can run in parallel with Phase 2]

Phase 6 (Clinical safety) — mostly already A; one verification pass, no dependency on 1-5
Phase 7 (Testing/release) — gates final sign-off on everything above
Phase 8 (Platform/ops, 13-21) — independent of 1-7; items are a mix of A (already fine), B (known gaps to schedule separately), D (flagged, not blocking), and E (explicit decisions/specialist review needed, listed above, not guessed at)
```

**Recommended immediate next step, pending your approval:** begin Phase 1 (privacy) and Phase 2 (Moments) together, since they share the same tables and the sequencing dependency between them is real; Phase 3's rules-based recommendation engine can start in parallel since it depends on neither. Phase 8 items classified **E** need your decisions before they can be scheduled at all; items classified **B**/**D** within Phase 8 can be scheduled as their own small, separate workstreams whenever you want them prioritized — none of them block Phases 1-7.

---

Waiting for your approval before any implementation begins.
