## Problem

Four navigation/flow dead-ends across the support path and check-in:

1. **IMG_4840 — "Skip this step" on `/focus/support-path` (step 1) is broken.** Skip jumps to step 2 (intensity/need) but leaves `topItem` null. The "Build my path" CTA is gated `disabled={!topItem || !needType}`, so the button stays grey forever.
2. **IMG_4841 — Dashboard "Try a 2-minute grounding reset" goes to `/tools` (a hub), not directly to a grounding reset.** User wants the link to land straight on the reset.
3. **IMG_4842 — "See what might help" on check-in's `need` step.** Today the button only enables once `needType` is selected and then the user is dropped into a long AI build that often shows nothing. User wants every need choice to always lead somewhere immediately and the suggestions screen to always render content.
4. **IMG_4843 — The "Putting something together…" / "Skip to suggestions" loading screen on `/check-in` `tailored` step is a dead-end.** "Skip to suggestions" only flips `planError=true`, but when `PostCheckinSuggestion`'s heuristic returns zero items the component renders `null`, leaving the user staring at a blank screen with no way forward. The screen also has no back-to-previous-step link.
5. **Back buttons always go to `/dashboard`.** In `CheckIn.tsx` (guided flow, lines 373–378 and 437–442) the back arrow is hard-coded to `navigate('/dashboard')` from every step. User wants Back to walk one step back through the flow, and only return to dashboard from the entry/pick screen.

## Changes

### 1. `src/pages/focus/SupportPath.tsx` — fix Skip and remove topItem gate

- `StepLoudest` `onSkip` (line 183): instead of just `setStep(2)`, also set `topItem` to the first candidate if any, otherwise to the sentinel `"__skip__"`. So step 2's CTA is never blocked.
- Step 2 (`StepIntensityNeed`) `disabled` prop (line 192): change to `disabled={!needType}` — `topItem` is no longer required to advance, because Skip means the user opted out of naming it.
- `topLabel` memo (lines 91–95): when `topItem === "__skip__"`, return `"what you're carrying"` so the AI prompt and downstream copy still read naturally.
- `startBuild` (line 97): drop the `!topItem` early-return; only require `needType`.

### 2. `src/lib/focusJourney.ts` — point the grounding skill at the actual reset

For every `GROUP_JOURNEY[*].skill.route`, replace `/tools` with `/moments/ground` (the existing 5-4-3-2-1 grounding moment route, already in `App.tsx` line 164). Keep labels untouched. This makes the dashboard "Try a 2-minute grounding reset" land directly on the grounding reset, and also fixes the same dead-end in the steady-state Best Next Step and onboarding checklist that read `journey.skill.route`.

### 3. `src/pages/CheckIn.tsx` — back goes one step back, never silent dead-end

Replace the two hard-coded `navigate('/dashboard')` back buttons (lines 373–378 quick step header and 437–442 guided header) with a `goBack()` helper:

```ts
const STEP_ORDER: Step[] = ['pick','open','mood','heaviness','helped','intensity','need','tailored'];
const goBack = () => {
  const i = STEP_ORDER.indexOf(step);
  if (i <= 0) navigate('/dashboard');     // only from 'pick' entry
  else setStep(STEP_ORDER[i - 1]);
};
```

The `quick` step's back still uses `setStep('pick')` (already correct). For `tailored`, `goBack()` returns the user to `need` (their previous screen).

### 4. `src/pages/CheckIn.tsx` — make the `tailored` loading screen always lead somewhere

In the `tailored` block (lines 630–662):

- Add a "Back to previous step" link inside the `planLoading` panel (calls `goBack()`).
- "Skip to suggestions" today does `setPlanLoading(false); setPlanError(true)`. Keep that, but also force the suggestions to always render something (next bullet).
- When `!planLoading && planError` (lines 652–662), if `PostCheckinSuggestion` would render `null` (zero heuristic matches), fall back to a guaranteed always-available card list pulled from the user's `needType`:
  - `calm_body` → CTA "Try a grounding reset" → `/moments/ground`
  - `make_sense` → CTA "Talk it through with Thera" → `/thera`
  - `be_heard` → CTA "Write what's loudest" → `/journal?compose=1`
  - Unknown / no `needType` → show all three.
  Implement this as a sibling block beneath `PostCheckinSuggestion` (or modify `PostCheckinSuggestion` to never return null). Easiest: add a small `<NeedFallbackCards needType={needType} onDismiss={…}/>` and render it whenever `planError && !planLoading`, alongside the existing component. Also include a "Back" button that calls `goBack()`.

### 5. Plan response — ensure `plan` is never empty

In `startBuild`/the check-in `tailored` effect, treat any response that has no `reset` route as `planError=true` so the user is routed to the always-on fallback instead of an empty `StepPath`. The hard-coded fallback already exists in `SupportPath.tsx` (lines 137–144); apply the same defensive default in `CheckIn.tsx`'s try block so `plan` is either populated or `planError` is set — never a third "loading forever" state.

## Out of scope

- No changes to the AI prompt, edge function, or rate-limit logic.
- No visual redesign of the cards or steppers — copy and routes only.
- No changes to `/profile/focus-areas` (the user's "skip on edit focus" complaint refers to the support path's Skip, not the Focus Areas editor).
