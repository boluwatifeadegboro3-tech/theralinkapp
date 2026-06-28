# Plan

Four coordinated changes. Today's Focus visual + behaviour is untouched — only inputs and refresh logic change. Check-in is rebuilt end-to-end.

---

## 1. Theralink Notice placement

Move the `TheralinkNoticeCard` render slot on `src/pages/Dashboard.tsx` from its current "below Your Path Today" position into the **Between-Sessions Support** group, immediately after the Today's Focus / Path block and before Moments Grid (i.e. inside the between-session support cluster, not floating above it). No behaviour change to the hook — only mount location.

---

## 2. Worldwide therapist directories

`src/components/findSupport/UKDirectoriesSection.tsx` becomes `DirectoriesSection.tsx` with regional groupings. Keep current UK entries (BACP, UKCP, BABCP, HCPC) under a "United Kingdom" header and add:

- **United States** — Psychology Today, APA Psychologist Locator, GoodTherapy, Inclusive Therapists
- **Canada** — CCPA Find a Counsellor, CRPO Public Register
- **Australia / NZ** — APS Find a Psychologist, PACFA Register, NZAC Find a Counsellor
- **Europe** — EFPA member directories, BÄK (Germany), Ordre des Psychologues (France)
- **Ireland** — IACP, PSI
- **Global / Cross-border** — Inclusive Therapists Global, Therapy Route, It's Complicated (EU online), Psychology Today (worldwide filter)

Render as collapsible region sections (default: user's locale region expanded, others collapsed). Update the closing italic line to drop "UK" wording. Update any importing pages (`FindSupport`, etc.) and the section heading copy from "Other UK directories" to "Therapist directories worldwide".

---

## 3. Today's Focus — check-in aware (no UI/behaviour changes)

### Edge function `supabase/functions/generate-todays-focus/index.ts`

Extend signal gathering to also fetch the **most recent check-in within the last 24 hours** (new schema: opening answer, mood words, body zones, one-sentence) and pass it to the LLM alongside the existing `life_context` / `onboarding_goals`.

Prompt additions:

- `life_context` is declared the **anchor** — themes must always reflect it.
- The recent check-in is declared a **refiner** — adjusts tone, language, and the three steps' specifics, but never overrides the anchor theme.
- If no check-in in 24h, behave exactly as today.
- Add explicit validator: regenerate if the model produces steps whose dominant theme drifts from `life_context`.

Return shape unchanged so the card renders identically.

### Hook `src/hooks/useTodaysDailyFocus.ts`

- Add staleness trigger: when a new check-in is inserted today, mark the cached `daily_focus` row stale and re-invoke `generate-todays-focus` with `force: true`.
- Implementation: subscribe to `check_ins` realtime channel for `user_id` OR expose a `refreshFromCheckin()` method called by the check-in completion handler. The latter is simpler and avoids extra socket cost.
- Preserve `theme` and `opening_line` on the refresh — only `steps` are allowed to change. Pass `preserve_header: true` to the function; function reads the existing row and reuses those two fields when present.

No changes to `YourPathTodayCard.tsx`.

---

## 4. Daily check-in rebuilt as conversational 5-step flow

### Routes / files

- New `src/pages/CheckInFlow.tsx` — single page, internal step state, no per-step routes.
- New components under `src/components/checkin/`:
  - `CheckInShell.tsx` — cream background, top progress dots (5), close ×, soft-fade `AnimatePresence` between steps, skip link slot.
  - `Step1Opening.tsx`, `Step2Mood.tsx`, `Step3Body.tsx`, `Step4Sentence.tsx`, `Step5Reflection.tsx`.
  - `BodyMap.tsx` — inline SVG silhouette with 6 hit zones (head, throat/chest, stomach, shoulders, hands, legs).
  - `VoiceNoteButton.tsx` — push-to-record using Web Audio → WAV → `openai/gpt-4o-mini-transcribe` via Lovable AI Gateway (streaming SSE for live partials). New edge function `transcribe-checkin-audio` proxies the upload server-side.
- New hook `src/hooks/useCheckInDraft.ts` — autosaves partial answers to localStorage keyed by date so close-× preserves progress.
- New hook `src/hooks/useAdaptiveCheckIn.ts` — derives Step 1 question (life_context × time-band), Step 3 body prompt, Step 4 sentence stem.

### Step specifications

Implements exactly the rules in the brief: typography (Cormorant Garamond italic 22px forest green for questions, Outfit 14px for inputs), cream bg, sage selection states, dot progress, "Skip this one" everywhere except Step 2, × top-left.

Step 5 calls a new edge function `reflect-on-checkin` which sends Steps 1–4 to Lovable AI (`google/gemini-2.5-flash`) and returns a 3-sentence Cormorant italic reflection. CTAs: "Talk to Thera about this" routes to `/thera-ai?context=checkin:<id>` (AI chat hook reads context param and pre-loads); "Done for today" returns to `/`.

### Data layer

Extend `check_ins` table (migration) with nullable columns:

- `opening_answer text`
- `opening_question text`
- `mood_words text[]`
- `mood_word_custom text`
- `body_zones text[]`
- `one_sentence text`
- `time_band text` (`morning|afternoon|evening|late_night`)
- `reflection text`
- `voice_used boolean default false`

Keep existing columns for back-compat (mood number stays nullable). RLS unchanged — already user-scoped. Grants verified.

On Step 5 render, insert the row; before that, only draft in localStorage. After insert, fire `refreshFromCheckin()` so Today's Focus re-generates within seconds.

### Entry points

- `src/components/navigation/MobileBottomNav.tsx` — centre + button routes to `/check-in` (new flow). If today's check-in already exists, route to read-back view `/check-in/today` with an "Add another note" button that opens a mini flow (Step 1 + Step 4 only, appended as `additional_notes` jsonb on the existing row).
- Dashboard prompt card "How's today landing?" added when no check-in today (replaces any old prompt). Soft, dismissible.

### Read-back view

`src/pages/CheckInToday.tsx` — renders the saved answers in the same Cormorant/Outfit aesthetic, with the reflection at the bottom and "Add another note" CTA.

---

## Technical notes

- **Voice transcription**: Web Audio API → 16 kHz mono WAV → POST to `transcribe-checkin-audio` edge function → forwards multipart to `https://ai.gateway.lovable.dev/v1/audio/transcriptions` with `openai/gpt-4o-mini-transcribe`. Streams `transcript.text.delta` events back as SSE so the text input fills in live.
- **Soft fade**: reuse existing `SoftTransition` / Framer `AnimatePresence mode="wait"` pattern (400ms).
- **Time band**: derived in `useAdaptiveCheckIn` from `new Date().getHours()`.
- **AI safety**: `reflect-on-checkin` strips risk language and routes to risk handler if crisis keywords detected (reuse existing `riskDetection.ts`).
- **No grants needed** for the new check-in columns (ALTER TABLE only). Existing `check_ins` grants remain.
- **Anti-drift validator** in `generate-todays-focus`: post-LLM, verify at least one of the `life_context` tokens appears in `theme` or `opening_line`; otherwise retry once with stronger instruction.

---

## Walkthrough I will provide after shipping

Grief + evening + "heavy"/"raw" + chest+stomach → expected Step 5 reflection example, expected Today's Focus regeneration (theme stays grief-anchored, steps shift to body-based grounding and a gentle evening container), and how to verify in `daily_focus` and `check_ins` rows.