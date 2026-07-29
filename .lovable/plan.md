# Theralink Comprehensive Fixes & Enhancements — Approved Plan

**Decisions locked in:**
- Execution: all 9 phases sequentially in one long build.
- "Between-Session Support" → **"Everyday Support"**.
- Prerendering: use `vite-plugin-prerender` (puppeteer) for `/`, `/privacy-policy`, `/terms`, `/trust`, `/dpia`, `/security/incident-response`, `/dpa` — keeps shared header/footer, adds ~30s to builds.
- Therapist "custom ask": single active ask per client with optional expiry date; therapist can edit or clear it anytime.

---

## Phase 1 — Auth, Session & Startup Stability
- Wire "Remember me" checkbox to Supabase persistence (local vs session storage).
- Refactor `src/lib/auth.tsx`: single `getSession()` on mount, `onAuthStateChange` updates state in place (no remount).
- Consolidate `SplashScreen` / `InitialLoader` / route Suspense fallbacks into one gated splash that shows only on cold start.
- Rework `src/main.tsx` chunk-recovery: verify a real 404 via HEAD before reloading; add cooldown.
- Suspense error boundary renders splash instead of null (fixes white screen).
- `AuthenticatedRedirect` uses `<Navigate replace>` without unmounting providers.
- Verify session restores on relaunch → authenticated users land on `/dashboard`, never bounce through landing.

## Phase 2 — Today's Focus Engine
- Migrations: `daily_focus.focus_date DATE`, `timezone TEXT`, `life_context TEXT`, `steps JSONB`, `generation_meta JSONB`; `profiles.timezone`.
- New `focus_step_library` table, seeded with ≥30 steps per (life_context × time slot) across 13 life contexts.
- Rewrite `generate-focus-plan` edge function:
  - Load last 30 days of steps → exclusion list.
  - AI generation with exclusion list as hard constraint.
  - Validate: no repeat within 30 days, no action-type in same slot >1/7d, no route duplication same day, opening-line theme differs from yesterday.
  - Per-step retry ≤3, then fall back to library.
  - Full `generation_meta` logging.
- Hourly cron: pre-generates focus for users whose local midnight passed in last 60 min.
- Immediate regeneration when `life_context` changes (excluding today's earlier steps).
- Client cache invalidation on `focus_date` mismatch.
- Fallback-usage >20% flag on founder dashboard.

## Phase 3 — Today's Focus UX
- Entrance animation: 600–1000ms total, 80–120ms stagger, easeOut/spring.
- Skeleton placeholders while AI generates — no blank card.
- "Write down…" CTAs → `/journal/new` with prefilled prompt.
- "Thera wants to ask you something" → open Thera and auto-send opener via `?from=thera_opener`.
- Actions re-render immediately when "what I'm carrying" updates.

## Phase 4 — Therapist ↔ Client Connections & Sessions
- Client "Cancel request" on directory pending state.
- Client "Disconnect from therapist" in settings + therapist card.
- Session request flow (from availability):
  - Insert into `session_requests` (pending).
  - In-app notification + Resend email to therapist.
  - Shows in therapist "Requests" tab.
  - Shows "Pending" in client "Sessions" list.
- Fix "Couldn't send invitation" — inspect `send-therapist-invite` logs, harden error paths, surface real error.
- Make "How I work" / "Between-session model" **compulsory** in therapist onboarding wizard.
- `TherapistPending.tsx` + welcome email: "minutes to 24 hours max" (was "2–3 business days").

## Phase 5 — Settings, Notifications & Polish
- Fix nickname input in settings (broken autosave binding).
- **Bug report card** in every Settings section: textarea + optional attachment → `bug_reports` table + admin email + admin console tab.
- Reposition toaster on mobile so notifications appear in viewport without scrolling.
- Convert foldable cards to Radix `Accordion type="single" collapsible` (only one open at a time).
- Audit all email templates → absolute `https://theralinkapp.me/…` links.
- Rename "Between-Session Support" → **"Everyday Support"** everywhere (dashboard, i18n keys, tour copy).

## Phase 6 — Check-in Redesign (Quick vs Full)
- Entry screen: two equal-weight buttons — "Quick check-in" / "I have a few minutes".
- Quick flow: mood word chips → templated acknowledgment ("Noted — {word} today. That's here for {therapist} to see.") → "Done for today" / "Say more" (routes into full flow, carries word forward).
- `check_ins.entry_type` column ("quick" | "full"); both surface equally in therapist digest.
- **Instant reflection**: after full check-in, one AI line noticing a pattern across last 7 entries (constrained, non-clinical prompt).
- **Context-triggered nudge**: push notification evening before scheduled session.
- **Therapist custom ask**: single active ask per client (optional expiry) → replaces generic check-in prompt.
- **Pre-session digest**: email therapist 1h before session AND auto-opens on client profile within 2h of a session.

## Phase 7 — Thera AI Redesign
- Rewrite system prompt: reflective, non-directive, validate emotion (not conclusion), Socratic challenge, escalate on crisis keywords → `/get-help`.
- Positioning copy in Thera intro/empty state.
- **Personality settings** (client): Compassionate / Reflective / Direct / Motivational — tone only.
- **Therapist per-client config** (`therapist_client_ai_config` table): challenge level, tone, topics to avoid, journalling prompts on/off, coping exercises on/off.
- **Weekly therapist summary**: AI-generated (journalling frequency, themes, suggested topics).
- **Thinking-state loader**: pulsing heart logo, rotating messages ("Reflecting on what you've shared…" etc.), context-aware topic detection, progressive fade-in, 1–2s min for non-urgent replies, `prefers-reduced-motion` respected.

## Phase 8 — Marketing, Legal & SEO
- Landing hero:
  - Remove "FOR ME / FOR PRACTITIONERS / Tap to switch view".
  - Add heading "Choose the experience that's right for you."
  - Rename "I Need Support" → **"I'm Here for My Wellbeing"** with new copy.
  - Update "I'm a Therapist" copy.
- Add real feature previews: check-in screenshot, session insights, therapist view.
- Pricing page: therapist tiers (Free 3 / Starter 10 / Pro unlimited), features, trial.
- "What this is not" section on landing.
- **Prerendering** via `vite-plugin-prerender` for landing + all legal routes.
- Legal doc updates:
  1. Name sub-processors (Supabase, Resend, Stripe, Google Gemini via Lovable AI Gateway).
  2. Remove "analytics providers (if applicable)".
  3. Add GDPR Art. 9(2)(a) reference for mental-health data.
  4. Retention summary table reconciling the three timelines.
  5. Peer Circle data-inventory line in DPIA.
  6. Add "Theralink Ltd" + company number to Privacy Policy "Who We Are".

## Phase 9 — Tour Updates
- Client tour: Quick check-in, new Today's Focus, Everyday Support, disconnect option.
- Therapist tour: custom-ask field, pre-session digest location, requests tab.

---

## Ship strategy
Long build — I'll execute Phase 1 → Phase 9 in order, calling migrations first per phase and verifying the build between phases. Expect multiple migration approval prompts along the way. I'll pause only if a migration or edge-function change surfaces an unexpected schema conflict.

Ready to switch to build mode on your approval.
