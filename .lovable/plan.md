
# Plan

Five connected pieces. I'll ship them in this order so each builds on the last.

---

## 1. Global soft screen transitions (400ms calm)

**New file:** `src/components/transitions/SoftTransition.tsx`
- Wrapper using framer-motion (already in deps) with these variants:
  - initial: `{ opacity: 0, scale: 0.98, y: 8 }`
  - animate: `{ opacity: 1, scale: 1, y: 0 }`
  - exit: `{ opacity: 0, scale: 1.02, y: -6 }` (release feel for closing)
  - transition: `{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }`
  - exit transition: `{ duration: 0.2, ease: 'easeOut' }` (cross-fade)
- Variant prop: `intent="default" | "crisis"` (crisis = 250ms).
- Variant prop: `reverseClose` for Moments closing back to Home.

**Route-level integration:** wrap `<Routes>` in `App.tsx` with `<AnimatePresence mode="popLayout">` and key each route by `location.pathname`. Each page component (or its outer layout) renders inside `SoftTransition`. Because most pages already share a layout shell, I'll add it at the layout level for:
- `ClientLayout` / dashboard tab content
- `TherapistLayout` / therapist views
- `MomentChrome` (Moments) — passes `reverseClose` on close
- `EmergencyCalm`, `SupportChat`, `SpiralSessionModal`, `Journal`, `Sit`, `Companions`, `TherapeuticTools`, `EveningRitual`, `Memory`, `Growth`, `Progress`, `MyTherapist`, `Therapist` digest

**Modal transitions:** extend our shadcn `Dialog` content with the same easing (override `data-[state=open]` / `data-[state=closed]` Tailwind animations in `dialog.tsx` to the cubic-bezier + 400ms).

**Background bridge:** add a fixed `body::before` cream layer (already cream) so cream→forest transitions cross-fade through cream — no white flash.

**Deferred-element rules** (inside specific screens, not the wrapper):
- `SpiralSessionModal` — breath circle gets `initial opacity 0`, fades in at `delay: 0.2` after open.
- `Grief` moment — candle component fades in + starts flicker at `delay: 0.3`.
- Thera AI chat — first assistant message scheduled with `setTimeout(400ms)` then typing indicator (existing) then message render.

**What to avoid (enforced in the variant):** no spring, no horizontal slide, GPU props only (opacity, transform).

**Reduced-motion:** `useReducedMotion()` collapses everything to a 150ms opacity fade.

---

## 2. Expand the Focus Areas taxonomy (32 options, 8 groups)

**Edit:** `src/lib/lifeExperiences.ts` — replace existing groups with the 8 groups from the brief, exact wording. Keep the `LifeExperienceGroup` enum but trim to the 8 specified (`daily_life_and_self`, `relationships`, `loss_and_change`, `identity_and_meaning`, `work_and_money`, `trauma_and_past`, `parenthood`, `big_life_moments`).

**New helper:** `mapLegacyFocusAreaToNew(oldId)` — maps both the old `onboarding_goals` ids (`anxiety`, `stress`, `depression`, `overthinking`, `relationships`, `self_worth`, `focus`, `life_transitions`) and old `life_experiences` ids to the closest new id (e.g. `stress → burnt_out`, `depression → everything_heavier`, `overthinking → mind_wont_switch_off`). Anything with no clean match goes into a new `custom_focus_areas` text array on `profiles`.

**Migration (supabase):**
- Add `profiles.custom_focus_areas text[] default '{}'`
- Add `profiles.focus_areas_updated_at timestamptz`
- Backfill: SQL `UPDATE profiles SET life_experiences = ...` translating legacy ids via a CASE map; unmatched legacy `onboarding_goals` strings appended to `custom_focus_areas`.
- Drop nothing — `onboarding_goals` stays as legacy fallback for now.

---

## 3. Grouped Focus Areas screen (`/profile/focus-areas`)

**New route + page:** `src/pages/FocusAreas.tsx` reachable from Profile settings card and from onboarding step.
- Cormorant Garamond italic reassurance line at top.
- 8 collapsible sections (default expanded) using shadcn `Accordion` styled to spec — italic Cormorant titles, 1px cream-deep divider, 24px gap.
- 2-column grid of soft cards per group. Selected = sage border + sage-pale bg + checkmark; unselected = cream + cream-deep border. Min height 44px.
- "Something else" section: text input (max 80), "+ Add another" link, custom entries render as removable cards.
- Sticky footer: "X selected" in sage, primary `Save changes` (or `Continue` in onboarding mode via `mode` prop), text link "I'd rather not say right now" that clears selections.
- Real-time save via debounced upsert to `profiles.life_experiences` + `profiles.custom_focus_areas`; updates `focus_areas_updated_at`.
- Wrapped in `SoftTransition`.

**Replace** the current `GoalSettings` card in Profile with a link card → `/profile/focus-areas` (preserves the existing entry point but moves the editing surface).

**Onboarding step:** swap the existing life-experience step component to render `<FocusAreas mode="onboarding" />`.

---

## 4. Focus Areas drive the experience

**New hook:** `src/hooks/useFocusAreas.ts` — returns `{ ids, customEntries, primaryGroup, hasAny, updatedAt }`. Reads from profile, recomputes on `focus_areas_updated_at` change (so edits propagate immediately on next screen visit, no re-login).

**Home greeting** (`usePersonalizedGreeting` or `DashboardGreeting`):
- Map: `grieving_someone → "Take this slowly today."`, `burnt_out → "We don't have to do much today."`, `anger_dont_know → "However today lands, you don't have to push."`, etc. Picks based on most-recently-weighted focus area; falls back to current greeting if none.

**Moments grid ordering** (`Dashboard` / moments section): sort the 6 Moments by relevance score derived from active focus area → moment mapping (`anger_dont_know → Anger`, `grieving_someone → Grief`, `mind_wont_switch_off → Spiralling`, `everything_heavier → Overwhelmed`, etc.). All 6 still shown.

**Check-in adaptive prompts**: extend `src/lib/checkin/adaptivePrompts.ts` with the new id → prompt map from the brief. If multiple active, rotate via `(dayOfYear + index) % activeCount`, weighted toward most recently added. Fallback: "What's been on your mind today?"

**Thera AI** (`spiral-support` / chat opening edge function): pass `focusAreas` in the request; system prompt instructs natural-language reference ("You said grief was part of what you're carrying — how is tonight landing?"). Never verbatim/clinical.

**Therapist pre-session digest** (`generate-pre-session-digest`): prepend line `What {client} is carrying right now: {plain-language list joined with ", "}` at the top of the rendered digest.

**Founder analytics**: add `/founder` query — aggregate count per focus area id across all profiles (anonymous). New card: "What people are carrying" with bar list.

---

## 5. Fix 2FA + remove sign-in security email

**2FA "factor already exists" error** (third screenshot): in the TOTP enrol handler (likely `src/components/profile/TwoFactorSetup.tsx`), before calling `supabase.auth.mfa.enroll`, list factors with `supabase.auth.mfa.listFactors()`. If an unverified `totp` factor named `TheraLink TOTP` exists, call `unenroll(factorId)` first, then enrol fresh. If a verified one exists, show "Two-step verification is already enabled" instead of erroring.

**Remove new-sign-in security email**: delete the trigger that calls `send-new-device-alert`. Concretely:
- Remove the call site in `src/lib/auth.tsx` (or wherever post-login it's invoked).
- Delete the edge function `supabase/functions/send-new-device-alert/` and remove its `config.toml` block if present.
- Leave the password-change + 2FA-enabled confirmation emails untouched (those weren't flagged).

---

## Technical notes

- All animation work uses framer-motion (already in `package.json`); no new deps.
- All DB changes via one migration with the column adds + backfill SQL.
- Edge function changes: `generate-pre-session-digest`, `spiral-support`. Delete: `send-new-device-alert`.
- No business-logic refactors beyond what's listed; UI/presentation otherwise untouched.

---

## How to test (I'll walk through after shipping)

1. **Transitions**: navigate Home → I'm spiralling → close. Should feel like a soft arrive + release. Open `/get-help` — slightly faster but still soft.
2. **Focus Areas grouped UI**: `/profile/focus-areas`, toggle across groups, add custom "Something else", verify sticky count updates, verify autosave (refresh page — selections persist).
3. **Adaptive content**: select only "I'm grieving someone" → home greeting becomes "Take this slowly today.", Grief Moment surfaces first, check-in prompt becomes "Did something today remind you of them?", Thera new chat opens with grief-aware greeting. Change to only "I'm burnt out" → greeting + prompt + Thera all shift on next visit (no re-login).
4. **Therapist digest**: open a client's pre-session digest — first line shows "What {nickname} is carrying right now: …".
5. **2FA**: tap Set up → if previous half-enrolled factor exists it's cleaned silently; QR appears. Already-verified shows friendly state instead of red error.
6. **Sign-in email**: log in from a new browser — no "New sign-in to TheraLink" email arrives.

Ready to build on approval.
