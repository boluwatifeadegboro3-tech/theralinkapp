# Adaptive support path after "What you're carrying"

Right now, tapping **Done** on the Focus Areas sheet just saves and dumps the user back to the dashboard. We'll replace that moment with a short, conversational hand-off that ends in a personalised plan they can act on immediately — and keep gently nudging them afterwards.

## The flow (≤ 90 seconds, 4 steps)

```text
[Focus Areas]
     │  Done
     ▼
1. Acknowledge        "Thank you for naming this." (1.5s soft transition)
     ▼
2. What's most alive  Show 3–6 chips of what they just picked.
                      "Which one feels loudest right now?"  → pick 1
     ▼
3. Intensity + need   Slider 1–10 ("just noticing" → "I can't carry it")
                      + 3 chips: "Calm my body" · "Make sense of it" · "Just be heard"
     ▼
4. Your path today    AI-generated card stack, scrollable:
                      • One 2-min reset (matched tool)
                      • One Companion read (matched lesson)
                      • One journal prompt (pre-filled)
                      • One Circle (if a relevant one exists)
                      • One insight line ("This often shows up when…")
                      Plus: "Talk it through with Thera" CTA
```

Every step has **Skip** and **Back**. Step 4 always renders — if the AI fails, we fall back to a deterministic mapping so it never dead-ends.

## What gets built

### 1. New route + flow component
`src/pages/focus/SupportPath.tsx` — 4-step stepper using existing `SoftTransition`, framer-motion fades, and the conversational stepper pattern already used in journaling/grounding.

Route: `/focus/path` (also rendered inline after `FocusAreas` `handleDone` instead of `navigate(-1)`, when there's ≥1 selection).

### 2. Hook into FocusAreas
`src/pages/FocusAreas.tsx` `handleDone`:
- If `totalCount > 0` and not in onboarding mode → `navigate('/focus/path')` instead of `navigate(-1)`.
- Onboarding mode unchanged.

### 3. New edge function: `build-support-path`
`supabase/functions/build-support-path/index.ts`

Input: `{ topItem, intensity, needType, allSelected }`
Calls Lovable AI (`google/gemini-3-flash-preview`) with a tight system prompt and a structured `Output.object` schema:

```ts
{
  acknowledgement: string,           // 1 sentence, plain English
  insight: string,                   // 1 sentence pattern reflection
  reset: { toolId, title, why },     // pick from known tool slugs
  companion: { id, title, why },     // pick from known companion slugs
  journalPrompt: string,             // ≤ 140 chars, second-person
  circleTag: string | null,          // matched circle tag or null
  gentleNextStep: string             // what to do tomorrow
}
```

Server passes the catalog of available tool IDs, companion IDs, and circle tags so the model can only choose from real items. Deterministic fallback map (per item × needType) lives in `_shared/focusPathFallback.ts` and is returned if the model call fails or returns an invalid ID.

### 4. Persist the session
New row in `user_tool_entries` with `kind='focus_path'` and payload = the chosen item + intensity + plan. Drives:
- Therapist pre-session digest (already consumes `user_tool_entries`)
- "Today's Focus" card on the dashboard ("You said *I feel emotionally exhausted* was loudest — here's what's still waiting")

### 5. Don't dead-end — gentle continuity
- After step 4, primary CTA is the first card (reset). Completing it returns to the path with that card checked.
- Secondary CTA: "Save my plan for later" → pins it as the top dashboard card for 48h.
- Push notification 6h later (uses existing daily-checkin-reminder infra): *"How's the weight of [topItem] now?"* → opens a 1-tap re-check (same slider). Logs to `mood_checkins` with the item tag.
- 24h later: dashboard shows a follow-up card: *"Yesterday you named [topItem]. Want to revisit it?"*

### 6. Dashboard surfacing
`src/components/dashboard/FocusAreas.tsx` gains a "Your current path" state when an active `focus_path` exists in the last 48h — shows the unfinished cards inline so users land back where they left off.

## Tone

- Clinical, plain English, second person. No emojis, no exclamation marks.
- Acknowledgements draw from a small handcrafted pool, not LLM, so they always land warmly: *"That took something to name."* / *"Naming it is the first move."* / *"This is heavy. You don't have to carry it alone."*
- The LLM only writes the **insight**, **why** lines, and **gentleNextStep** — the structure is fixed.

## Out of scope

- Therapist-side surfacing of the path (already covered by the existing digest cron; no changes needed now).
- New tools or companions — we only route to existing ones.
- i18n strings for the new flow (English only; matches current FocusAreas).
- Changes to the taxonomy itself.

## Technical notes

- Edge function uses the `_shared/ai-gateway.ts` helper already in the project; reads `LOVABLE_API_KEY` from env.
- Stepper state is local React state; only the final plan is persisted.
- Intensity ≥ 8 → step 4 automatically pins a red "I'm Spiraling" CTA at the top and shortens the reset to a 2-min grounding (5-4-3-2-1).
- Intensity ≥ 9 with `needType='just be heard'` AND any keyword match against the emergency list → show the existing red Get Help banner above the path. Matches the Emergency Response Plan memory.
- All new copy goes through the existing input-validation caps (≤200 chars journal prompt, etc.).

## Files touched

- `src/pages/FocusAreas.tsx` — redirect on Done
- `src/pages/focus/SupportPath.tsx` *(new)*
- `src/components/focus/PathCard.tsx` *(new, ~80 LoC)*
- `src/App.tsx` — route registration
- `src/components/dashboard/FocusAreas.tsx` — "Your current path" state
- `supabase/functions/build-support-path/index.ts` *(new)*
- `supabase/functions/_shared/focusPathFallback.ts` *(new)*
- Migration: none (reuses `user_tool_entries` jsonb payload)
