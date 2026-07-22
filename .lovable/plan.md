
# All-remaining backlog: execution plan

Four blocks in one pass. Sequenced so foundations land first, then UI restructure, then app-wide sweeps. Existing design language (Notion+Stripe clinical minimal, Forest Green) is preserved throughout — this is structural, not visual.

## Block 1 — Therapist dashboard restructure

Keep current design tokens. Restructure the therapist portal into five focused views under `src/pages/therapist/*` and route them off `TherapistSidebar`.

- **Dashboard**: today's caseload signals only. Cards: "Needs attention" (deterioration alerts + red/yellow flags), "Sessions today", "Homework awaiting review", "Recent Thera noticed" (renamed from "AI noticed" everywhere — global rename).
- **Clients**: list already exists; add filter chips (Attention / Active / New / Paused) and a persistent search. No column changes.
- **Workspace**: notes + templates + assignments, grouped in a single 3-tab shell.
- **Notifications**: new `src/pages/therapist/Notifications.tsx` — grouped by client, marks-as-read, foldable cards (reuses the invitation card foldable primitive).
- **Analytics**: new `/therapist/analytics` — caseload health (WHO-5 avg, mood trend, PHQ-9 movement), homework completion %, session cadence. Aggregate only, no per-client PHI at this level.
- **Thera Insights** (new tab under Workspace): surfaces `ai_insights` grouped by client with an "Apply as note" action.

Global rename: "AI noticed" → "Thera noticed" across `TheralinkNoticeCard`, notifications, digests, and edge-function copy.

## Block 2 — Client detail page reorganisation

Single route `/therapist/clients/:id` restructured into a signals-first vertical stack (mobile-safe, no horizontal scroll):

1. Header: name, status pill, last active, quick actions (Message, Schedule, Add note)
2. **Signals strip**: WHO-5 sparkline, mood 7-day, PHQ-9/GAD-7 latest, risk flag count
3. **Thera noticed**: dimension-aware insight cards with CTAs
4. **Unified timeline**: reflections + check-ins + pulse + sessions + homework, chronological (reuses `Timeline.tsx` filtered by client)
5. **Homework & assignments**: assigned / in-progress / completed tabs
6. **Assessments**: latest scores + trend
7. **Notes**: SOAP editor already exists — keep, move to bottom

## Block 3 — App-wide interaction audit

Two sweeps:

- **Dead-link sweep**: script walks every `<Link>`, `navigate(...)`, and `href` in `src/` and cross-checks against the router config in `src/App.tsx`. Anything unresolved gets a report; broken ones fixed or removed.
- **`useAsyncAction` retrofit**: every `<Button onClick={async ...}>` in the app is wrapped with the existing `useAsyncAction` hook so the first tap disables the button, shows the pending state, and never double-fires. Prioritised: onboarding, invitations, focus plan, pulse, therapist workspace.

Delivered as a single sweep PR with a short report in `docs/interaction-audit.md` listing every button touched.

## Block 4 — Query performance pass

- Identify N+1s in: client dashboard, therapist Clients list, `/timeline`, wellbeing detail, notifications.
- Convert per-row fetches to `.in()` batch queries.
- Add covering indexes where the linter or `pg_stat_statements` flags sequential scans on hot paths (`reflections(user_id, created_at)`, `check_ins(user_id, created_at)`, `pulse_responses(user_id, created_at)`, `ai_insights(therapist_id, created_at)`, `therapist_clients(therapist_id, status)`).
- One migration for indexes, code changes for batch fetches.

## Sequencing

```text
1. Global rename "AI noticed" -> "Thera noticed"        (foundation)
2. Perf migration: indexes                               (foundation)
3. Therapist restructure (Block 1)
4. Client detail reorg (Block 2)   -- consumes Block 1 shell
5. Interaction audit sweep (Block 3)
6. N+1 code changes (Block 4)
```

## Technical notes

- No design-token changes. Reuse `Card`, `Tabs`, `Sheet`, `Badge` from shadcn as configured.
- `TherapistSidebar` already exists — extend its items, don't rebuild.
- `useAsyncAction` already exists — this is a retrofit, not a new API.
- New tables: none. New edge functions: none. Migrations: one (indexes) + one (rename any DB-stored copy referring to "AI noticed" if present in `insight_actions.title`).
- Foldable card primitive already used in invitations; reuse for notifications.
- All new routes registered in `src/App.tsx`, therapist-role-guarded.
- `docs/interaction-audit.md` is the audit deliverable.

## Scope guardrails

- No visual redesign. No new color, no font swap, no layout language change.
- No new AI models introduced. Existing Gemini flows unchanged.
- No auth changes. No RLS relaxation.

## Deliverables checklist

- [ ] Rename sweep merged
- [ ] Index migration applied
- [ ] `TherapistSidebar` updated, 5 views live
- [ ] `/therapist/notifications`, `/therapist/analytics` live
- [ ] Thera Insights tab live
- [ ] Client detail page restructured
- [ ] Dead-link report + fixes
- [ ] `useAsyncAction` retrofit merged
- [ ] N+1 batch fetches merged
- [ ] `docs/interaction-audit.md` committed
