
# Product Maturity Pass — 4 Phases

Each phase ships fully, is verified with Playwright, and leaves the app in a deployable state. I stop after each phase and hand back before starting the next.

---

## Phase 1 — Client Dashboard + Global Polish

**Dashboard collapse (one purpose per screen).** Today the dashboard stacks: HeroGreeting → RiskFlag → NextSessionPill → TherapistBanner → YourPathToday → SavedPath → MyTherapist → Crisis → RightNow → TheraOpener → TheraProactiveNudge → TheralinkNotice → BetweenSessionGrid → TherapistSuggestion → DailyQuote. That's the "welcome / today's focus / carrying / first journey saying similar things" problem.

Consolidate to one primary flow:

```text
┌───────────────────────────────────────────┐
│ ContextualHero                            │
│ "Good morning, Sam."                      │
│ "Yesterday felt heavy — let's keep        │
│  today simple."                           │
│ [ Start here → ] one primary CTA          │
└───────────────────────────────────────────┘
  Safety strip (only if risk flag or crisis)
  NextSessionPill (only if session exists)
  TherapistConnectionBanner (only if pending)

┌───────────────────────────────────────────┐
│ Between sessions                          │
│ MyTherapist · Journal · Toolkit · Thera   │
│ (BetweenSessionGrid — one card style)     │
└───────────────────────────────────────────┘

  Right now (moments)   ← collapsed by default, 6 items
  Daily reflection      ← unchanged
```

Removed from the primary column: YourPathTodayCard, SavedPathCard, TheraOpenerCard, TheraProactiveNudge, TheralinkNoticeCard, DailyFocus duplication. Their intents fold into ContextualHero's one CTA (chooses journal / check-in / toolkit / therapist based on last check-in, streak, unread therapist message, pending session).

**ContextualHero logic** (`src/components/dashboard/ContextualHero.tsx`, new):
- Greeting line: time-of-day + nickname.
- Context line: derived from last check-in (mood delta vs prior, days since last, streak milestone, unread therapist msg, upcoming session today). Uses existing `useDashboardData`, `calculateStreakWithShield`, `useMessageNotifications`.
- Single CTA resolved by priority: crisis flag → Get help; unread therapist msg → Open messages; no check-in today → Check in; pending journal draft → Continue reflection; else → Today's suggestion (existing `useBestNextStep`).

**Global polish layer:**
- Design tokens audit: single spacing scale, radius `0.75rem` everywhere, one shadow token, one card border. Sweep `src/components/dashboard/**` and `src/components/client/**` for one-off `rounded-*`, `shadow-*`, hardcoded colors → replace with tokens from `index.css`.
- Motion: wrap route roots in `SoftTransition`; add staggered fade-in on card lists via `useFadeInOnScroll`. No jumpy mounts.
- Loading states: replace every `Loading…` / spinner label with human strings ("Preparing today's focus…", "Understanding what you're carrying…", "Building your check-in…"). Central `src/lib/loadingCopy.ts`.
- Empty states: rewrite journal, therapist, toolkit, notifications empties per brief.
- Microcopy sweep: Submit → Save reflection, Continue → Create today's plan, Done → You're all set. Central pass on primary buttons.
- Kill technical labels: `make_sense`, `life_experience`, `tag`, raw enum keys wherever they surface. Extend `src/lib/checkin/tagLabels.ts` and add a shared `humanizeKey()` fallback; audit therapist + client views.
- Delight: first-journal ✨, 7/14/30-day streak toasts via existing `TheraMoment`.

**Security headers hardening** in `public/_headers`: add HSTS preload (already present), CSP (self + Supabase + Stripe + fonts), tighten `Referrer-Policy` (already present), keep `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy` (already present). Note: httpOnly session cookies aren't compatible with Supabase JS SPA — I'll flag in Phase 4 rather than break auth.

**Verify:** Playwright — sign in as a client with recent check-ins, screenshot the new dashboard, confirm one hero + one CTA + no duplicate cards, no `make_sense` strings anywhere, transitions are smooth.

---

## Phase 2 — Therapist Console "I need this" moment

Rebuild `ClientDetailSheet` / `ClientDetailOverview` opening view to show, above the fold:

```text
Since your last review (Nov 28 → today)
─────────────────────────────────────────
  Stress   ↑ 6.4 → 7.8      Mood ↓ 6 → 4
  Streak   9 days             Check-ins 11
  Emerging topics: work · sleep · anxiety

Suggested session focus
  • Work overwhelm resurfaced 4×
  • Sleep <5h on 3 nights
  [ Draft agenda → ]

Session prep         Assignments        Journal highlights
  Last agenda         3/4 completed      3 shared entries
  [ Open ]            [ Review ]         [ Read ]

Questions to explore
  • "What changed after Tuesday?"
  • "Is the work pattern feeling different?"
```

New: `src/components/therapist/ClientSinceLastReview.tsx`, `SuggestedSessionFocus.tsx`, `QuestionsToExplore.tsx`. Data from existing `check_ins`, `session_summaries`, `client_milestones`, `reflections`, `therapist_session_notes`. Only shared entries (`is_shared_with_therapist=true`) — already enforced.

Dashboard-level "Attention today" list on `TherapistDashboardView` shows clients with the biggest since-last-review deltas, not just recency.

**Verify:** Playwright — sign in as therapist, open a demo client, screenshot the new overview, confirm delta panel + suggested focus + agenda draft link work.

---

## Phase 3 — Thera Intelligence

Upgrade the Thera chat edge function + system prompt:

- Response contract: 1–2 sentences, one thoughtful question per turn, never diagnose, never advise, reflect + ask.
- Memory: fetch top-N recent `user_memory_facts` + last 3 check-ins + last shared journal snippet; inject as system context. Reference gently ("Last Tuesday you mentioned work was overwhelming — how has that been?").
- Crisis detection: keyword + light classifier; on trigger, respond with the exact brief-approved line and render a subtle crisis link chip in the UI.
- 3-day inactivity nudge: extend the existing re-engagement edge function to send Thera-voiced push/email at day 3.
- Predictive push: cron reads user's median check-in hour from `check_ins`, schedules a gentle push in `push_subscriptions` at that hour if none today. Guardrails: max 1/day, quiet hours 22–07 local.
- Trend surfacing: weekly detector job compares 7-day mood/stress vs prior 7 days; if delta ≥ threshold, surfaces one insight card in dashboard ("Your mood has been lighter this week — want to reflect on what changed?"). Never exposes raw numbers.

Input hardening on Thera: 2000-char cap, server-side sanitization, per-user context isolation, system prompt states never reveal itself.

**Verify:** Playwright — send a Thera message referencing "work," confirm reply cites prior context in ≤2 sentences and ends with one question; type a crisis keyword, confirm crisis chip appears.

---

## Phase 4 — Final Polish & QA

- Full-app microcopy + empty/loading sweep on any surface Phases 1–3 didn't touch (Progress, Journal, Toolkit, Notifications, Settings, Therapist Console secondary tabs).
- Motion audit: every route uses `SoftTransition`, every list uses stagger, no layout jank.
- Consistency audit: single script scans for hardcoded `bg-white`, `text-black`, `#hex`, off-scale `rounded-*`, off-token `shadow-*`; fix violations.
- Accessibility pass: focus rings, aria-labels on icon buttons, contrast on new tokens.
- Security posture doc: what we hardened, what SPA constraints prevent (httpOnly cookies), what runtime does enforce (RLS, TLS, AES at rest, rate limiting on edge functions, trusted-device model via `known_devices`, 30-min idle timeout).
- Full Playwright regression: signup → onboarding → dashboard → check-in → journal → thera → therapist link → therapist console → session — screenshot every step, diff against Phase 1 baseline.

---

## Technical Notes

- No schema changes in Phase 1. Phase 2 adds one view helper RPC (`get_client_since_last_review`). Phase 3 adds `thera_predictive_pushes` table + cron. Phase 4 no schema.
- Preserve every existing route and public URL.
- Existing tests kept green; new tests added for ContextualHero priority resolver, since-last-review calc, Thera crisis detection.
- I'll pause and hand back after each phase.

Approve to start Phase 1.
