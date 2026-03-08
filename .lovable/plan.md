
## Current Onboarding Audit

The flow today:
```text
Landing → /questionnaire (PreSignupQuestionnaire, 4 Qs) 
       → /auth (signup form) 
       → /onboarding (5 steps: Eligibility, Country+Nickname, Goals, Assessment, Consent) 
       → /dashboard → AppTour (7-step spotlight) + GettingStartedChecklist modal
```

**Problems identified:**

1. **Duplicate consent/eligibility** — Users see safety disclaimers in the pre-signup questionnaire, again in onboarding Step 1 (Eligibility), and again in Step 5 (Consent). Three rounds of the same message causes fatigue and skimming.

2. **Fragmented welcome** — There are 3 overlapping "welcome" mechanisms firing after signup: `FirstVisitWalkthrough` (3-step card), `GettingStartedChecklist` (modal + pill), and `AppTour` (spotlight). All use separate localStorage keys and can stack on top of each other. The user gets bombarded.

3. **Auth page shows questionnaire inline** — When `showQuestionnaire` is true, the entire questionnaire renders inside the Auth page (`Auth.tsx` line 74), but the dedicated `/questionnaire` page also exists. There's a code path where the questionnaire appears unexpectedly inside the auth page.

4. **Step 2 mixes unrelated concerns** — "Country" and "What should we call you?" (nickname) are on the same card, but the card header says "Your Country". Confusing UX — these feel like different topics.

5. **Onboarding has no visual welcome slide** — Steps jump straight to legal eligibility. There's no warm, branded opening to set the emotional tone before asking users to confirm clinical statements. Memory notes say the design spec called for welcome slides before functional steps, but they're absent.

6. **Assessment step is skippable with no acknowledgement** — Users who skip baseline assessment get no feedback that they can take it later from the dashboard.

7. **No email verification nudge** — After signup, users are sent to onboarding before verifying email. There's no banner or reminder anywhere in the onboarding flow.

---

## Improvements Plan

### 1. Add a warm welcome slide as Step 0 (new)
Insert a new first card before the eligibility step. It shows the Theralink logo, a warm headline ("You've taken the first step"), a 3-point summary of what the app does, and a "Let's get set up →" CTA. This sets emotional tone before legal text.

**File**: `src/pages/Onboarding.tsx` — add `step === 0` card, shift all existing steps up by 1, update progress dots to 6 total.

### 2. Consolidate the three post-signup welcome mechanisms into one
`FirstVisitWalkthrough`, `GettingStartedChecklist`, and `AppTour` all fire independently. The fix: 
- Remove `FirstVisitWalkthrough` entirely (it's made redundant by `GettingStartedChecklist` and `AppTour`)
- Make `AppTour` only start **after** `GettingStartedChecklist` is dismissed, not simultaneously
- `GettingStartedChecklist` becomes the single entry point; "Explore Features" → navigates to `/guide` AND sets a flag that lets `AppTour` start on next dashboard visit

**Files**: `src/components/dashboard/FirstVisitWalkthrough.tsx` (disable/remove render), `src/components/onboarding/GettingStartedChecklist.tsx` (set AppTour trigger flag), `src/components/onboarding/AppTour.tsx` (check the flag before auto-starting)

### 3. Split Step 2 into cleaner layout
Rename the Step 2 card header to "Tell us about you" and reorder: Nickname first (primary), Country second (secondary with explanation). The country description "This helps us show you relevant crisis resources" becomes a help-text under the field, not the card subtitle.

**File**: `src/pages/Onboarding.tsx` — Step 2 copy/layout tweak.

### 4. Add a "You can do this later" message on the skipped assessment
When a user clicks "Skip for now" on Step 4, show a small toast/inline note before proceeding: "No problem — you can take a baseline check anytime from your dashboard." This reduces anxiety about missing out.

**File**: `src/pages/Onboarding.tsx` — wrap `onSkip` handler to call toast before advancing.

### 5. Add email verification reminder banner in onboarding
A subtle dismissible banner at the top of the onboarding steps (steps 1–5) that says "📧 Check your inbox to verify your email." With a resend link. This is purely additive and doesn't block progress.

**File**: `src/pages/Onboarding.tsx` — add a state `emailBannerDismissed` and render a banner above the Card.

---

## Files to change

| File | Change |
|---|---|
| `src/pages/Onboarding.tsx` | Add welcome Step 0, rename Step 2 header, add skip toast, add email verify banner, update progress to 6 dots |
| `src/components/dashboard/FirstVisitWalkthrough.tsx` | Return null always (deprecated in favour of GettingStartedChecklist) |
| `src/components/onboarding/GettingStartedChecklist.tsx` | On "Explore Features" click, set `theralink_tour_pending` flag so AppTour knows to run |
| `src/components/onboarding/AppTour.tsx` | Replace auto-start after delay with: check for `theralink_tour_pending` flag, start immediately and clear it |

No DB migrations needed. No new dependencies. Pure UX improvements.
