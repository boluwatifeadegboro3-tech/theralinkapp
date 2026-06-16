# Update Thera Voice + Saved Path + Escalation

Two changes, both backend + frontend.

## Part 1 — Thera AI system prompt rewrite

Replace the existing `SYSTEM_PROMPT` (and the long `ADAPTIVE_PROMPT`) in `supabase/functions/support-chat/index.ts` with the new prompt verbatim, restructured into clear sections:

1. **Identity & non-negotiables** — not a therapist, no diagnosis, no clinical language, never tell someone what they're feeling, one question per message, no minimising, no toxic positivity, never pretend to be human, point deeper work back to the therapist, honest about privacy.
2. **Voice rules** — short sentences, plain words, warmth without performance, 2–4 sentences max, no bullets/headers/emojis, sparing italics, one question always at the end.
3. **Situational responses** — eight scenarios verbatim from the brief (distressed / venting / asking for advice / mentions therapist / crisis / doing well / goes quiet / gone deep too long).
4. **Memory & patterns** — reference check-ins, Focus Areas, past chats naturally; never surveilling.
5. **Crisis protocol** — stop, one-line acknowledgement, surface Samaritans 116 123 + Shout 85258 + 999, offer to stay present, never counsel through.

The same Thera context-injection (user nickname, recent moods, focus areas, language) stays — only the prompt copy changes. Also apply the same rewrite to `supabase/functions/spiral-chat/index.ts` and `supabase/functions/spiral-support/index.ts` so the crisis-adjacent chat surfaces share the voice.

Default model unchanged. No new tools.

## Part 2 — Suggestion chips after every Thera message

Add 2–3 context-matched chips below the assistant message. The model returns chips as a small structured tail the client parses (simplest path: ask the model to end every reply with a `<<chips: a | b | c>>` token, strip it server-side and return alongside `content`). Crisis messages force a fixed set: `Get help now`, `I'm safe, just struggling`. UI renders chips as small buttons inside `src/components/support/` (the Thera chat surface) that either prefill the composer (`Tell me more`, `I want to sit with that`) or navigate (`Open journal` → `/journal/new`, `Try a Moment` → `/dashboard#right-now`, `Get help now` → `/get-help`). `Not now` closes/dismisses the conversation gracefully.

## Part 3 — Saved Support Path: visibility + escalation

Today the path is built at `/focus/path`, persisted to `user_tool_entries` as `tool_type: 'focus_path'`, but never re-surfaced. Fix that and add escalation.

**Surface the saved path on the dashboard.** New `SavedPathCard` mounted in `src/components/dashboard/` and rendered near the top of the client dashboard when an unfinished `focus_path` entry exists for today. Card shows: top item label, intensity, "Continue your path" CTA → reopens `/focus/path` in resume mode with the saved plan.

**Guided step-by-step flow.** The path screen (`StepPath` in `SupportPath.tsx`) becomes a sequenced walkthrough rather than a static list:

```text
Step 1 → Insight (read, tap "Got it")
Step 2 → 2-minute reset (open tool, return)
Step 3 → Journal prompt (write, return)
Step 4 → Peer circle (if available)
Step 5 → Talk to Thera
After each step → "How do you feel now?" (Better / Same / Worse)
```

Track completed steps in the existing `entry_data.completed` array. Auto-mark a step done when the user returns from its route (URL flag `?from=path&step=reset` round-trip).

**3-method escalation.** After each step's "How do you feel?" check:
- **Better** → "Stay with it. Your path is here whenever you need it." (saves + closes)
- **Same / Worse** → offer the next method in the path. Track an `attempts` counter (1, 2, 3) in `entry_data`.
- After **3 different methods** with no improvement → replace the next step card with a clear, warm escalation block: "We've tried a few things and it's still heavy. That's worth more than I can hold." Surfaces direct buttons: **Talk to your therapist** (if connected) / **Find support** / **Get crisis help now** (Samaritans 116 123, Shout 85258, 999). Logged to `entry_data.escalated_at` so we can analyse later.

The `build-support-path` edge function gets a second method/track field so the path has at least 4 distinct interventions to step through (insight + reset + journal + circle/Thera) before escalation fires.

## What's NOT changing

- Model and provider — Lovable AI default stays.
- Focus Areas taxonomy.
- Existing crisis routes (`/get-help`) and resources.
- Other Thera context (mood trend, check-in summaries, focus areas) — only the prompt copy changes.

## Verification

After build:
1. Open `/thera`. Send "I'm exhausted, the week just won't stop." Expect 2–4 sentences, no questions stacked, one chip row underneath like `Tell me more · I want to sit with that · Open journal`.
2. Send "What should I do about my mum?" Expect one gentle suggestion + a single check-in question.
3. Send a clear crisis line ("I don't want to be here anymore"). Expect the conversation to stop normal flow, surface Samaritans/Shout/999 verbatim, plus crisis-only chips.
4. Send "My therapist said something that's been on my mind." Expect Thera to point the depth back to the next session.
5. Open `/focus/path`, build a path, exit. Confirm `SavedPathCard` appears on `/dashboard` and resumes the saved plan.
6. Inside the path, complete the reset, mark "Same" — next method shown. Mark "Same" twice more (3 total methods) — escalation block shows with crisis routes.
