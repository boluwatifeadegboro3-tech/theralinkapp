## Scope

Five linked changes, shipped in one pass:

1. Theralink Notice card — fixed home placement + meaningful next step
2. Today's Focus — six-signal intelligence rewrite
3. Full app organisation + cleanliness pass
4. Reflection Mode (new `/reflect` flow)
5. Shared Milestones (therapist visibility)

---

## 1. Theralink Notice card

**Placement**
- Move `<TheralinkNoticeCard />` into `Dashboard.tsx` in the natural scroll flow, directly under `YourPathTodayCard`, above the Moments grid.
- Remove any floating / overlay / toast usage. Card returns `null` when there's no active notice (no placeholder, no empty shell).
- Only one notice rendered at a time — `useTheralinkNotices` already gates to one; confirm and lock.

**Structure (rewrite `TheralinkNoticeCard.tsx`)**
- Label: `I've noticed something` (small caps, sage `#4a7c6a`, 10px, letter-spacing 1.5px)
- Observation: existing pattern text + a meaning sentence appended based on `notice.kind`:
  - problem → "That kind of shift is sometimes worth sitting with."
  - positive → "That's worth noticing."
  - consistency → "Habits like this tend to compound quietly."
- Primary action button (sage bg, cream text, pill) routed by notice kind:
  - emotional → `/thera-ai?seed=<noticeBody>` — "Explore this with Thera"
  - journaling/check-in → `/journal/new` — "Write about this"
  - moment-relevant (sleep / anger / overwhelm / grief) → `/moments/<id>` — "Open a Moment"
  - positive → `/journal/new?prompt=Something has been shifting. What do you think changed?` — "Reflect on this"
- "Not now" plain text link beneath → dismisses for 14 days (extend `theralink_notices_dismissed` insert with `snooze_until = now() + 14 days`; update `useTheralinkNotices` filter to respect it).

**Design tokens**
- Background `#d8e2dc`, 3px left border `#4a7c6a`, radius 16px, 20px padding.
- Observation in Cormorant Garamond italic, forest green, 15px.
- 400ms fade/slide via Framer Motion (already wired; tune to 400ms).

**Notice metadata extension**
- Add `kind: 'emotional' | 'journaling' | 'moment' | 'positive' | 'consistency'` and `momentId?: string` to the Notice type in `useTheralinkNotices.ts`. Tag every template.

---

## 2. Today's Focus — genuine intelligence

**Edge function `generate-todays-focus`**

Rewrite signal collection to read:

| Signal | Source |
|---|---|
| 1. 7-day check-in cadence + sustained low mood (<4 for 5+ days) | `check_ins` last 7d |
| 2. User's typical app-open hour vs current hour | `analytics_events` (app_open) histogram |
| 3. Yesterday's check-in + yesterday's `daily_focus` row | `check_ins`, `daily_focus` |
| 4. Mood trend (linear slope last 5 days) | `check_ins.mood_score` |
| 5. Untouched Moments relevant to `life_experiences` | `user_tool_entries` (filter `tool_type LIKE 'moment_%'`) vs the 6 moment ids |
| 6. 5+ day consecutive check-in streak | `check_ins` |

Pass a structured `userState` block to the LLM (`google/gemini-3-flash-preview`) with a system prompt that defines the four tone modes (heavy / stable / improving / new) and the step-shape rules (micro vs expansive vs gentle-acknowledgement-first vs welcoming).

Output JSON schema:
```
{
  greeting: string,        // tone-appropriate opener
  memory: string | null,   // only if a 7d check-in answer > 5 words; quote content, never the question
  steps: [
    { title, why, ctaLabel, ctaRoute }  // 3 items; first step = acknowledgement after hard yesterday
  ],
  suggestedMoment?: { id, line }  // Signal 5 — surfaced at most once
}
```

**Client**
- `YourPathTodayCard` consumes new shape; hides memory line entirely if `memory == null`.
- `useDailyFocus` cache key includes `yyyy-mm-dd` so it regenerates daily; invalidate when life_context changes.

---

## 3. App organisation + cleanliness pass

**Home (`Dashboard.tsx`)** — enforce this exact order, delete anything else:
1. Greeting
2. `YourPathTodayCard`
3. `TheralinkNoticeCard` (null when none)
4. Six Moments grid, sorted by `life_experiences` relevance
5. Recent check-ins / journal (compact list)
6. Find Support / Thera AI entry

Audit + remove: `DailyFocusCard` (legacy), `TodayFocusCard` (legacy), `FirstJourneyCard` once journey complete, any stray widgets/promos. Keep onboarding gating already in place.

**Design tokens (`index.css` + `tailwind.config.ts`)**
- Spacing utilities: card padding 20/24, card gap 16, section heading mt-24/mb-12, screen px-20 mobile.
- Typography classes: `.screen-title`, `.card-title` (Cormorant 28/20, forest, 500), `.body` (Outfit 14, #5a544c, 1.6), `.label-eyebrow` (Outfit 11, #8b8478, 1px tracking, uppercase), `.btn` (Outfit 13/500).
- `.card-base`: bg #fff, 1px #efeae0, radius 16, shadow `0 2px 12px rgba(30,58,47,0.05)`. Refactor cards to use it; exemptions: notice card (sage), Your Path Today (primary visual).

**One primary per screen** — audit Dashboard, Profile, Moments, Journal, Reflections, Thera AI, Therapist screens. Demote secondaries to outline / text link.

**Bottom nav (`MobileBottomNav.tsx`)** — exactly 5 items in order: Home, Moments, Check in (centre, elevated FAB style), Thera AI, Profile.

**Empty states** — replace raw strings with italic Cormorant copy for: check-ins list, journal, reflections, therapist-connected, recent activity, milestones section. Centralise in `src/lib/emptyStates.ts`.

**Raw text audit** — grep for snake_case keys, `null`, `undefined`, field names, "No data" — replace each with human copy.

---

## 4. Reflection Mode (new)

**Route** `/reflect` → `src/pages/Reflect.tsx`

**Flow**
1. Open: cream screen, AI-generated question 1 from life_context + recent check-ins (edge function `generate-reflection-question`).
2. Borderless textarea, no limits. "Done" button enables once non-empty.
3. On Done: call `generate-reflection-followup` with question 1 + answer 1 → returns one deeper follow-up. Only then render question 2.
4. User answers, taps Done.
5. Call `save-reflection` → AI generates short Cormorant-italic title + persists.
6. Two-dot progress indicator. 400ms transitions. Reduced-motion respected.

**Storage** — new table `reflections`:
```
id uuid pk, user_id uuid, title text, q1 text, a1 text, q2 text, a2 text,
created_at timestamptz, shared_with_therapist boolean default false
```
+ GRANTs to authenticated/service_role, RLS `user_id = auth.uid()`, plus SELECT for therapist when `shared_with_therapist` and a row exists in `therapist_clients`.

**Edge functions**
- `generate-reflection-question` — reads `profiles.life_context` + last 3 check-ins, returns one question.
- `generate-reflection-followup` — reads q1+a1, returns one deeper question.
- `save-reflection` — generates title, inserts row, optional `share` flag, fires Shared Milestone.

**Entry points**
- Soft home card "Take five minutes to reflect" (lives in section 5 of new hierarchy).
- Bottom nav: Reflect sits beside Journal inside Profile → Library; **not** added to the 5-item nav (spec limits nav).
- Past reflections in Reflections page, visually distinct from check-ins (italic title, different leading icon).

---

## 5. Shared Milestones

**Table** `client_milestones`:
```
id uuid pk, client_id uuid, therapist_id uuid, kind text,
created_at timestamptz, surfaced_in_digest_at timestamptz null,
viewed_by_therapist_at timestamptz null,
unique (client_id, kind)   -- fires once per client per kind
```
GRANTs + RLS: client can insert own; therapist can SELECT where they own the relationship.

**Milestone kinds**
`first_moment`, `first_reflection`, `streak_5`, `first_share`, `first_thera_ai`, `first_life_context`, `crisis_access`.

**Triggers (client-side helpers in `src/lib/milestones.ts`)**
- Insert with `on conflict do nothing` from each origin: Moment open, Reflection save, check-in save (compute streak), share toggle, Thera AI first open, life_context update, `/get-help` open.

**Therapist surfaces**
- `generate-pre-session-digest` edge function: append "Since your last session" block listing milestones since previous session's `created_at`. Mark them `surfaced_in_digest_at`. Hide block when none.
- Therapist client card: sage dot when `created_at > viewed_by_therapist_at`. Clear on profile open.
- Crisis kind (`crisis_access`): excluded from digest. Sends immediate notification via `send-therapist-reply-push`-style flow with neutral copy: "[Client] accessed crisis support resources in Theralink…". Never includes content.

**Design in digest**
- Section title Cormorant italic "Since your last session"
- Each line: 6px sage dot · Outfit 13px ink-soft · one short sentence.

---

## Technical notes

- Migrations: `reflections`, `client_milestones`, add `snooze_until` to `theralink_notices_dismissed`, add `kind`+`momentId` columns or JSON metadata to `theralink_notices_surfaced`.
- New edge functions: `generate-reflection-question`, `generate-reflection-followup`, `save-reflection`. Update: `generate-todays-focus`, `generate-pre-session-digest`.
- Frontend new: `src/pages/Reflect.tsx`, `src/lib/milestones.ts`, `src/lib/emptyStates.ts`, design-token classes in `src/index.css`.
- Frontend rewrite: `TheralinkNoticeCard.tsx`, `Dashboard.tsx`, `MobileBottomNav.tsx`, `useTheralinkNotices.ts`, `YourPathTodayCard.tsx`, `useDailyFocus.ts`.
- Delete legacy: `DailyFocusCard.tsx`, `TodayFocusCard.tsx`, `useTodaysFocus.ts` (after confirming no remaining importers).

## Testing walkthrough (after build)

Test user: 5 days mood ≤3, yesterday mood=2 with distress tag, `life_experiences` includes `grief`.

Expected Today's Focus output:
- Tone = heavy. Greeting opens with continuity: "Yesterday was heavy. Today doesn't have to fix anything."
- Memory line quotes a real recent answer if >5 words, else hidden.
- Three steps are micro (1–2 min), restorative: e.g. "Sit for 60 seconds" (acknowledgement first), "Open the Grief Moment" (Signal 5 if untouched), "Note one small thing that helped" — no expansive journaling asks.
- Streak / "you're doing great" language suppressed.

Contrast with stable+improving user: warmer-direct tone, "Something has been shifting this week", expansive steps (full journal, reflection).

Shared Milestone test: as test client, open Grounding Moment → row inserted with kind `first_moment`. Trigger pre-session digest for the linked therapist → "Since your last session" lists the line; second digest run does not repeat it.
