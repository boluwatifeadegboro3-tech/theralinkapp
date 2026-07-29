## Fixes

### 1. Theralink loading screen — static wordmark
`src/components/SplashScreen.tsx`: remove `animate-pulse-gentle`. Render a static "Theralink" wordmark on cream, no animation, no dots.

### 2. Today's Focus stale when "Carrying" changes (Grief → Burnout)
`src/hooks/useFocusActionPlan.ts` only reads the day's cached rows and never regenerates when the user's carrying tags change. `supabase/functions/generate-focus-plan/index.ts` also only writes once per day.
- Compute a `context_hash` from the current carrying tags + top feeling tags on the client, pass it to the edge function.
- Edge function: if the stored plan's `context_hash` differs from the incoming hash (or `force: true`), delete today's rows and regenerate — heading, subtext, and all 4 actions get re-derived from the new tag (Burnout vs Grief).
- Client: when `YourPathTodayCard` sees the carrying tags change, call `regeneratePlan()` automatically.

### 3. Toast/error position always visible
`src/components/AppShellAdornments.tsx` already uses `position="top-center"` for Sonner, but the "Please describe the issue" error on the bug-report card is a legacy toast anchored to document top (see screenshot 3 — appears above page, not viewport).
- Switch that validation to an **inline field error** under the textarea in the bug-report card (no toast at all for form validation).
- Audit other in-page validation toasts on Settings and convert to inline errors.
- Confirm `Sonner` toaster is `position="top-center"` and `richColors` (already set) so any remaining toasts render fixed to the viewport, not the document.

### 4. "I'm overwhelmed" → "Pick one to look at" flow
`src/pages/moments/Overwhelmed.tsx` currently jumps straight to `/journal/new`. Replace with an inline "Look at it" step showing the picked item and three follow-ups:
1. **Reframe it** — opens a short thought-reset prompt inline
2. **Break it down** — turns the item into 1–3 tiny next steps (stored to `captured_moments`)
3. **Write about it** — then routes to `/journal/new?prompt=…`
Save the chosen path + item to `captured_moments` so it feeds the intelligence profile.

### 5. Vibrating top header on scroll
`src/components/dashboard/DashboardHeader.tsx` uses `sticky top-0` + `bg-background/85 backdrop-blur-xl` — same iOS Safari jitter root cause as the landing nav.
- Give the header a fixed height (`h-16`).
- Remove `backdrop-blur-xl` and translucent `/85`; use opaque `bg-background`.
- Add `transform-gpu will-change-transform` to stabilize compositing.
- Apply the same fix to any therapist portal header using the same pattern.

### 6. Feature explanations everywhere
Users should understand what each screen and card is for.
- Extend `src/components/layout/PagePurpose.tsx` so every top-level client page renders a one-sentence "What this is for" explainer under the title (Dashboard, Reflections, Progress, Profile, Tools, Moments, Journal, Check-in, Companions, Evening Ritual, Everyday Support, Get Help).
- New `FeatureExplainer` component: a small `(i)` info button next to every major dashboard card header (Today's Focus, Right Now moments, Suggested Focus, Reflections, Progress cards, etc.) that opens a popover with **what it is**, **what it does**, **when to use it**.
- Expand `src/pages/AppGuide.tsx` (Explore Theralink) so each listed feature has a detailed description card rather than just a link.
- Add "Replay app tour" in Profile → Settings so users can revisit the onboarding walkthrough anytime.

Scope: client-facing pages first. Therapist portal explanations can follow in a second pass if you want.

## Technical notes
- Files: `src/components/SplashScreen.tsx`, `src/hooks/useFocusActionPlan.ts`, `supabase/functions/generate-focus-plan/index.ts`, `src/components/dashboard/YourPathTodayCard.tsx` (or wherever carrying tags are read), `src/pages/moments/Overwhelmed.tsx`, `src/components/dashboard/DashboardHeader.tsx`, `src/components/settings/BugReport*.tsx`, `src/components/layout/PagePurpose.tsx`, new `src/components/layout/FeatureExplainer.tsx`, `src/pages/AppGuide.tsx`, plus explainer copy inserted on each major client page.
- No schema changes; edge function change is additive (adds `context_hash` handling).
