## Scope

Four workstreams, delivered end-to-end:

1. Auto-update on new production deploys (no manual refresh).
2. Fix the completed "Later today" Focus row that currently opens check-in history.
3. Turn Thera Pulse into a short, adaptive, memory-aware conversation.
4. Confirm the therapist-invite 401 is resolved and surface a friendlier error.

The therapist-invite fix (missing `verify_jwt = false` in `supabase/config.toml` + inline `getClaims`) was already deployed at the end of the previous turn. The error in the screenshot was thrown before that deploy; the plan re-verifies it and adds a friendlier toast so failures no longer surface as the raw "The app encountered an error" overlay.

---

## 1. Auto-update on new deploys

**Version manifest**
- Vite `build.rollupOptions` already hashes JS/CSS. Add a tiny `postbuild` step that writes `dist/version.json` containing `{ buildId: <hash>, builtAt: <ISO> }`. `buildId` = short hash of the main entry file so any real deploy changes it.
- Serve `version.json` with `Cache-Control: no-store` via `public/_headers` so every check reads the freshest value.
- Ensure `index.html` also gets `Cache-Control: no-store` (add to `public/_headers`); hashed assets keep the default long cache.

**Client poller (`src/lib/appUpdate.ts`)**
- On boot, read the initial `version.json` and remember `buildId`.
- Poll `/version.json?ts=<now>` every 60s, on `visibilitychange` → visible, and on `online`.
- When `buildId` changes, mark `updatePending = true` (exposed via a small store/hook).

**Safe auto-reload**
- Add `useIsBusy()` that returns true when any of: a form with `data-updating` is dirty, a payment flow route is active (`/checkout`, `/billing/*`), a reflection composer is open, or a global `window.__theralinkBusy` counter > 0. Long-lived flows call `markBusy()/clearBusy()`.
- When `updatePending && !isBusy`, wait 3s idle, persist `sessionStorage.postUpdatePath = location.pathname + search + hash`, then `location.reload()`.
- On boot, if `postUpdatePath` is present and matches a valid in-app route, `navigate(postUpdatePath, { replace: true })` and clear it. Auth state persists automatically via Supabase's localStorage session.

**Service worker (`public/sw-push.js` already exists)**
- Add `self.skipWaiting()` in `install`, `clients.claim()` in `activate`, and a `message` listener for `{ type: 'SKIP_WAITING' }`.
- In the client SW registration, on `updatefound` → new worker `installed` → post `SKIP_WAITING`. Listen for `controllerchange` and reuse the same "safe reload" gate above.
- Purge old runtime caches in `activate` by deleting any cache whose name doesn't match the current build id.

**Verification**
- Bump `version.json` manually on a preview build, open two tabs (desktop + mobile), confirm both reload within ~60s without user action, that a route like `/reflect/new` with dirty content does **not** reload until the composer is closed, and that the user lands back on the same route logged in.

## 2. "Later today" completed row opens check-in history

**Diagnosis (to confirm first in build mode)**
Read the dashboard tree wrapping `YourPathTodayCard` (`Dashboard.tsx`) and the completed row markup in `YourPathTodayCard.tsx` lines 464-471. The completed slot renders only a non-interactive `<span>`, so the navigation must come from either (a) a parent element wrapping the whole card with an `onClick` that routes to check-in history, or (b) a stray click handler on the `motion.li` after completion. Confirm with a `console.log` before editing.

**Fix**
- Ensure the completed `motion.li` has no `onClick`/`role="button"` and `stopPropagation` on the row so a parent card click can't hijack it.
- If the parent card is the culprit, remove that global click and expose explicit CTAs only.
- After the fix, tap the "Completed" row on mobile and desktop; nothing should navigate.

## 3. Thera Pulse — adaptive conversation

**Schema (new migration)**
```
pulse_responses (
  id uuid pk, user_id uuid, prompt_id uuid references pulse_prompts,
  step int, question text, question_key text,
  answer_value int, answer_label text, answer_tags text[],
  mood_int int, recovery_score int, related_checkin_id uuid,
  created_at timestamptz default now()
)
```
- RLS: owner-only select/insert/update; therapist read via existing `therapist_clients` policy pattern.
- GRANT SELECT, INSERT, UPDATE on `public.pulse_responses` TO authenticated; GRANT ALL TO service_role.
- Add columns to `pulse_prompts`: `conversation_id uuid`, `step int default 0`, `parent_response_id uuid`.

**Edge function `pulse-next-step`** (new, `verify_jwt = false` + in-code `getClaims`)
- Input: `{ conversationId, lastResponse: { question_key, answer_value, answer_label } }`
- Uses Lovable AI Gateway (`google/gemini-2.5-flash`) with a system prompt that:
  - Reads the user's last 20 `pulse_responses`, current carrying tags, latest check-in mood, and wellbeing dimension trends via `buildUserContext`.
  - Returns strict JSON: `{ followUp: { text, kind: 'buttons'|'chips'|'scale', options: [...] } | null, closingAction: { label, route, kind } }`.
  - When enough history exists, biases openers/follow-ups to reference past patterns ("Your breathing usually feels more open after journaling — how is it now?").
- If AI fails or returns null, deterministic fallback picks a follow-up from a static map keyed on `question_key + answer bucket` so the card is never a dead end.

**Edge function `pulse-generate-insight`** (nightly cron, batches per user)
- Aggregates last 14 days of `pulse_responses` + check-ins, produces up to 3 short insights, stores in the existing `intelligence_insights` (or `wellbeing_insights`) table that already feeds Progress and therapist summaries.

**Client refactor (`TheraPulseCard.tsx` → conversational)**
- Replace one-shot scale with a stepper:
  1. Render current prompt with dynamic controls (scale / buttons / chips).
  2. On answer: `insert pulse_responses`, `update pulse_prompts.answered_at` for that step, call `pulse-next-step`. If `followUp` returned, render the next step; else render `closingAction`.
- Closing card always shows a single primary CTA from the AI response (Breathing / Reflection / Journal / Talk to Thera / Continue) plus a subtle "Not now" that just closes without penalty.
- "Something else" option opens a small textarea; text is saved as `answer_label`, tagged via the same AI call so it feeds insights.

**Learning + memory**
- `useActivePulsePrompt` avoids resurfacing a `question_key` answered in the last 48h (query filter on `pulse_responses`).
- Extend `src/lib/memory.ts` to include the 5 most recent Pulse Q/A pairs in the Thera companion context so chat naturally references them ("Yesterday you mentioned feeling tense before your meeting…").

**Verification**
- Answer a pulse prompt; confirm a follow-up appears, a closing action appears, a `pulse_responses` row exists, the same `question_key` doesn't reappear for 48h, and the response shows up in the therapist client detail feed.

## 4. Therapist invite 401 — final check

- Redeploy `send-client-therapist-invite` (already using inline `getClaims`).
- Replace the raw error toast in `JoinTherapist.tsx` (the "Invite my therapist" screen) with: title "Couldn't send invite", description "Please try again in a moment. If it keeps happening, contact support." — the dark "Error" overlay in the screenshot comes from the generic uncaught-error boundary because the current handler re-throws.
- Manually call the function with a real session token via `supabase.functions.invoke` and confirm 200 + `email_send_log` row.

---

## Technical details

- Files to add: `src/lib/appUpdate.ts`, `src/hooks/useAppUpdate.ts`, `src/hooks/useIsBusy.ts`, `supabase/functions/pulse-next-step/index.ts`, `supabase/functions/pulse-generate-insight/index.ts`, one migration for `pulse_responses` + `pulse_prompts` columns, `postbuild` script `scripts/write-version.mjs`.
- Files to edit: `vite.config.ts` (postbuild hook), `public/_headers` (no-store on `index.html` + `version.json`), `public/sw-push.js`, `src/main.tsx` (SW registration + update boot), `src/components/dashboard/TheraPulseCard.tsx`, `src/components/dashboard/YourPathTodayCard.tsx` (completed-row click fix), `src/pages/JoinTherapist.tsx` (friendly error), `supabase/config.toml` (register the two new pulse functions with `verify_jwt = false`).
- No changes to auth-managed schemas. All new tables get explicit GRANTs + RLS.
- No new secrets required — Pulse AI calls use `LOVABLE_API_KEY` via the AI Gateway.

## Out of scope

- Rewriting existing check-in / reflection flows.
- Payment provider changes.
- Marketing site or landing copy.
