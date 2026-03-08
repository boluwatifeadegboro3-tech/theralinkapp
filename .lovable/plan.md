
## Issues Found in Full Audit

### 1. Dead import in Auth.tsx — `ReferralInput` imported but never used in JSX
`src/pages/Auth.tsx` line 22 imports `ReferralInput` from `@/components/referral/ReferralInput`, but the Auth page already has its own inline referral code input (the `<div className="rounded-lg border-2 border-dashed...">` block at lines 535–556). The `ReferralInput` component is never rendered anywhere in the file — it is purely a dead import. This is a minor code quality issue and could cause a TypeScript/lint warning.

**Fix**: Remove line 22 (`import { ReferralInput } from '@/components/referral/ReferralInput';`) from `Auth.tsx`.

---

### 2. `showQuestionnaire` state in Auth.tsx is set but never actually renders the questionnaire inline
`handleModeChange` sets `setShowQuestionnaire(true)` when switching to signup, but nothing in the JSX reads `showQuestionnaire` to render anything — there is no `{showQuestionnaire && <PreSignupQuestionnaire ...>}` block. This means clicking "switch to signup" from login silently sets a state value that does nothing. The `PreSignupQuestionnaire` import (line 19) is also unused in the rendered JSX. The actual pre-signup flow runs at `/questionnaire` via `PreAuthQuestionnaire.tsx`.

**Fix**: Remove the unused `showQuestionnaire` state and its related dead code block (`handleModeChange`'s `setShowQuestionnaire(true)` branch), remove the unused `PreSignupQuestionnaire` import, and remove the `handleQuestionnaireComplete` function since it is never called from the Auth JSX either.

---

### 3. `GettingStartedChecklist` modal can conflict with the confetti/navigation timing
The welcome modal fires after a 2-second delay for new users. The confetti + navigation on onboarding completion takes 2.4 seconds before reaching the dashboard. It is possible the 2-second modal timer starts the moment the component mounts in the brief window before navigation fires, meaning on extremely slow connections the modal could start to appear on the onboarding page itself. The guard `if (!user || !isNewUser || dismissed) return null` does render on the onboarding page if the component is mounted there.

**Fix**: Add an additional guard in `GettingStartedChecklist` that checks whether the current pathname is `/onboarding` before starting the timer, using `useLocation`.

---

### 4. `canProceedStep2` only requires `country` — nickname is optional but label says "What should we call you?"
This is correct by design (nickname is optional), but the `canProceedStep2 = country` guard can be confusing since only country is required. No code change needed — just documenting it is intentional.

---

### 5. AppTour tooltip can clip off-screen on mobile
The tooltip uses absolute positioning with `translateX(-50%)` centered on the target element. For bottom-nav elements (position `top`) on a 375px mobile screen, the tooltip width of `w-72` (288px) can overflow if the target is near either edge. No `max()` / `clamp()` or viewport clamping is applied.

**Fix**: Clamp the tooltip `left` position in `getTooltipStyle()` so it stays within the viewport — min `16px` from left edge, max `calc(100vw - 304px)`.

---

## Plan

### Files to change

| File | Change |
|---|---|
| `src/pages/Auth.tsx` | Remove unused `ReferralInput` import, remove unused `PreSignupQuestionnaire` import, remove dead `showQuestionnaire` state + `handleQuestionnaireComplete` function, remove the dead `setShowQuestionnaire(true)` line in `handleModeChange` |
| `src/components/onboarding/GettingStartedChecklist.tsx` | Add `useLocation` guard: don't start the 2s modal timer if `pathname === '/onboarding'` |
| `src/components/onboarding/AppTour.tsx` | Clamp tooltip `left` in `getTooltipStyle()` to prevent off-screen overflow on narrow mobile screens |

No DB migrations needed. No new dependencies.
