## Problem

1. **IMG_4844 — "Putting something together…" hangs / hits 429.** The `tailored` step calls the `build-support-path` edge function with a 10s client timeout. When the function is slow, rate-limited (429), or rebuilds repeatedly on remount, the user is stuck staring at the spinner.
2. **IMG_4845 — Fallback screen is cluttered and unclear.** When `planError` triggers, we render `PostCheckinSuggestion` ("Start a Guided Track" + "Explore Guided Tracks" + "Continue to Dashboard") AND a separate fallback cards block AND a Back/I'm done bar. Duplicate CTAs, no hierarchy, two competing "primary" actions, no clear "do this first" instruction.

## Changes (UI/presentation only, in `src/pages/CheckIn.tsx`)

### 1. Remove the AI build from the tailored step

- Delete the `useEffect` block (lines 176–227) that calls `supabase.functions.invoke('build-support-path', ...)`.
- Remove `plan`, `planLoading`, `planError`, `planSlow` state and the `PathPlan` interface (lines 19–26, 75–78).
- Remove `planRequestedRef`.
- Delete the entire `{planLoading && ...}` block (lines 652–674) and the `{!planLoading && !planError && plan && ...}` block (lines 750–end of that branch).
- Keep the `tailored` step itself — entering it just renders the curated suggestion screen immediately. No spinner, no network call, no 429 possible.

### 2. Redesign the tailored screen as one organized list

Replace the current fallback markup (lines 676–748) with a single clean layout:

```
A few things that might help                 (h1)
[eyebrow] Based on how you're feeling
─────────────────────────────────────────────

▸ PRIMARY (highlighted card, picked from needType)
  • calm_body  → "Try a 2-minute grounding reset" → /moments/ground
  • make_sense → "Talk it through with Thera"     → /thera
  • be_heard   → "Write what's loudest"           → /journal?compose=1
  (if no needType: default to grounding reset)

▸ ALSO HELPFUL (two muted cards, the other two needType options)

▸ BUILD LONGER-TERM SKILLS (single muted card)
  "Start a Guided Track" → /skills

Footer:
  [ ← Back ]                       [ I'm done ✓ ]
  Continue to Dashboard  (tertiary text link, centered)
```

Concretely:
- One `h2` "A few things that might help" + small eyebrow "Based on how you're feeling".
- One `PrimaryCard` (filled border in `primary/40`, `primary/5` bg) — the action matching `needType`. Includes an UPPERCASE eyebrow "Start here" so users know what to do first.
- A `Also helpful` section label, then the other two needType cards rendered as plain `bg-card` cards (no primary fill).
- A `Build longer-term skills` section label with one card linking to `/skills` (the existing tracks hub the screenshot was using). Use the existing `BookOpen` icon and copy from `PostCheckinSuggestion` ("Build lasting skills with structured, expert-designed modules at your own pace.").
- Drop `PostCheckinSuggestion` from this screen — its CTAs are folded into the layout above so there are no duplicates.
- Footer row: `Back` (calls existing `goBack()`) on the left, `I'm done` (calls `setStep('done')`) on the right, and a small `Continue to Dashboard` text button centered below.

### 3. Verify the "See what might help" button

Confirm `step === 'need'` Next button (line 641) still routes to `setStep('tailored')` — no change needed; the new screen renders instantly so the button now actually leads somewhere useful.

## Out of scope

- No changes to `build-support-path` edge function (it's still used by `/focus/support-path`).
- No backend, rate-limit, or AI prompt changes.
- No changes to the `done`, `pick`, `open`, `mood`, `heaviness`, `helped`, `intensity`, `need`, or `quick` steps.
- No changes to `PostCheckinSuggestion` itself (still used elsewhere).
