Large scope, so grouped into phases. Everything is client-side + one edge function; no schema changes required except a small `daily_focus.source_context` column so downstream screens know why the plan was generated.

## Phase 1 — "What I'm Carrying" input feels like journaling
Files: `LifeExperiencesSheet.tsx`, `UpdateExperiencesPrompt.tsx`, any "Something else" textarea in `CheckInFlow.tsx` / `EveningRitual.tsx`.
- Remove `maxLength` from the "Something else" and free-form carrying textareas. Keep a soft technical cap at 5000 chars (silent, no counter).
- Swap `<Textarea rows=…>` for an auto-growing textarea (measure scrollHeight on input, min 3 rows, no max).
- Wire drafts through the existing `useDraftAutosave` hook, keyed by field id, debounced 400ms to localStorage; restore on remount.
- Drop any visible "x/120 characters" counter.

## Phase 2 — Update carrying → regenerate Today's Focus live
Files: `useTodaysFocus.ts`, `useTodaysDailyFocus.ts`, `daily_focus` writer, new/edge fn.
- Add edge function `regenerate-daily-focus` (Lovable AI, `openai/gpt-5.5`) that takes the latest carrying entries + recent check-ins and returns `{ focus, right_now, later_today, tonight, source_context }`. Store into `daily_focus` (upsert per user per day).
- On save inside `LifeExperiencesSheet` / `UpdateExperiencesPrompt`, call the edge function, then broadcast a Supabase realtime `daily_focus` change.
- `useTodaysFocus` subscribes to `postgres_changes` on `daily_focus` scoped to `user_id = auth.uid()` and re-fetches on any change. Add framer-motion `AnimatePresence` fade/slide when the payload id changes so the dashboard swaps smoothly with no reload.

## Phase 3 — Sequential adaptation (Right Now → Later → Tonight)
Files: `YourPathTodayCard.tsx`, `daily_plans`, edge fn above.
- When a slot is marked complete, append `{ slot, completed_at, tool_used }` to `daily_focus.completions` (jsonb).
- The edge fn is re-invoked with the completions context and only regenerates the *next unstarted* slot(s), preserving completed ones.
- The card highlights the newly rewritten slot with a subtle badge ("Updated after your reset").

## Phase 4 — Thera opens with context
Files: `SupportChat.tsx`, `useSupportChat.ts`, all entry points (Today's Focus card, Right Now / Later / Tonight buttons, Reflection, Update Carrying, journal prompts, mood insights, notification deep links, moment pages).
- Adopt a single query-string contract: `/support-chat?from=<source>&ref=<id>` — sources: `todays_focus | right_now | later_today | tonight | reflection | carrying_update | journal_prompt | notification | mood_insight | moment_<name>`.
- Update every entry point to build the URL with `from` and any relevant id (focus row id, prompt id, notification id).
- `useSupportChat` reads params, fetches the referenced object + last carrying update + last check-in, and seeds a system+opening assistant turn using a small prompt template map (one line per source). Example: `carrying_update → "I noticed you updated what you're carrying. Tell me more about what's been happening."`
- Persist the seed so refresh keeps continuity: conversation row stores `origin_source` and `origin_ref`.

## Phase 5 — Day-long continuity graph
- The edge fn always loads the last 24h of: latest carrying, today's completions, latest reflection, latest journal, latest mood — and feeds them as structured context. Tomorrow's first `daily_focus` build reads yesterday's reflection + tonight's journal to seed continuity.
- No new tables; use existing `check_ins`, `reflections`, `journal entries`, `daily_focus.completions`.

## Phase 6 — Global em/en dash purge
- Add a repo lint script `scripts/no-dashes.mjs` that scans `src/**/*.{ts,tsx}`, `src/i18n/locales/**/*.json`, and `supabase/functions/**/*.ts` for `—` / `–` in string literals & JSX text. Runs in CI (`bun run lint:dashes`), fails on any match outside an allow-list (date ranges like `2020–2024`).
- One-time sweep rewriting existing occurrences: run the script in `--fix-report` mode to list every hit, then hand-rewrite each sentence using periods, commas, or line breaks (per the user's examples). Covers landing, dashboard, onboarding, therapist console, journal, reflections, notifications, emails (edge functions), empty states, error toasts, marketing.

## Phase 7 — Split Settings from Profile
Files: `src/pages/Profile.tsx`, `src/pages/Settings.tsx` (new/existing), `App.tsx` routes, header/nav links.
- Profile page keeps only: avatar, nickname, member-since, focus areas summary, achievements, connected therapist, subscription/plan snapshot (read-only), personal stats.
- Move to Settings: appearance, notifications, language, location/timezone, privacy, security, danger zone, integrations, data export, circle memberships, goal settings — i.e. every card currently rendered in `Profile` that is preference/config.
- Add a "Settings" link in the profile menu and bottom nav (already exists in header for md+; ensure mobile access via profile menu row).
- Both pages get a shared back button; Settings mirrors the sectioned layout already used on the therapist side.

## Technical notes
- Realtime channel names namespaced per user (`daily_focus:${userId}`) to avoid cross-user updates.
- Edge fn uses `LOVABLE_API_KEY` + `openai/gpt-5.5`; handles 402/429 with a toast fallback keeping the previous plan visible.
- Animations: `framer-motion` `AnimatePresence` with 200ms crossfade; respect `prefers-reduced-motion`.

## Out of scope / follow-ups
- Rewriting long-form marketing site copy beyond the automated sweep (a human editorial pass may still be wanted).
- Push notification body copy on already-sent notifications (only new ones will follow the new style).

Confirm and I'll build phases 1 → 7 in order, verifying each with a Playwright pass on the dashboard/Thera flow before moving to the next.
