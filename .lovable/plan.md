## 1. Today's Focus info popover — fit the screen, say less

The popover currently overflows the top of the viewport on mobile (screenshot 1).

- Cap it to the viewport: width `min(20rem, calc(100vw - 2rem))`, `max-height: 70vh` with internal scroll, `side="bottom"`, `collisionPadding`, and `avoidCollisions` so it never runs off the top.
- Cut the copy roughly in half:
  - What it is: "Your personalised plan for today."
  - What it does: "Four small actions — right now, later today, this afternoon, tonight."
  - When to use it: "Open it each morning and tick actions off."
- Drop the bullet list (now folded into one line) so the card is 3 short rows.

## 2. Header vibration while scrolling

The sticky dashboard header (circled in screenshot 2) jitters and content shows through above it on iOS.

- Remove `transform-gpu will-change-transform` from `DashboardHeader` — a promoted layer on a `position: sticky` element is what causes the repaint wobble in mobile Safari.
- Keep `sticky top-0`, opaque `bg-background`, fixed `h-16`, and add `contain: paint`.
- Apply the same treatment to the landing nav in `src/pages/Landing.tsx` and the therapist portal header if they use the same pattern.

## 3. Today's Focus actions don't change when "what I'm carrying" is updated

Verified causes in `supabase/functions/generate-focus-plan/index.ts`:

- `CARRY_TO_TRIGGER` only maps 8 life-experience ids. The full picker has ~40, so most selections map to **zero** triggers and fall through to the hardcoded `triggers.push("stress")` fallback — same input, same plan.
- The action library has uneven trigger coverage (grief: 4 actions, anxiety: 21). Combined with the hard novelty rule (`seenIds` → `-Infinity` for anything used in the last 14 days), the few grief-specific actions get filtered out and generic actions win again.

Fixes:
- Expand `CARRY_TO_TRIGGER` to cover every id in `src/lib/lifeExperiences.ts` (grouped mapping — loss ids → `grief`/`low_mood`, identity ids → `low_mood`, work ids → `work_stress`/`burnout`, etc.).
- Turn the 14-day novelty rule into a soft penalty (e.g. `-3`) rather than `-Infinity`, so a strongly matching action still wins over a generic unseen one.
- Increase the weight of the top carrying trigger so carrying dominates time-band and weight tie-breaks.
- On the client, after the forced regenerate resolves, refetch instead of relying only on the returned payload, so the card visibly updates.

## 4. "I'm overwhelmed" should do the work for the user

Today `/moments/overwhelmed` asks the user to list items and then pick one and choose Reframe / Break down / Write — more decisions while overwhelmed.

New flow (replacing the choice step, keeping the same visual language):
1. **Settle** — a 40-second guided breath (paced circle) starts immediately, no input required.
2. **Offload** — "What's on you right now?" free-text or quick list, single field, optional.
3. **Theralink decides** — instead of asking the user to pick, the app picks the single item and the single next step for them, states it plainly ("Start here: …"), and offers one action button. Uses the existing `pulse-next-step` style edge call when text was entered, with a deterministic rule-based fallback so it always resolves offline.
4. **Set it down** — confirmation screen; everything captured to `captured_moments` as today.

Reframe / break-down / journal remain reachable, but as a secondary "something else instead" link, not the primary path.

## 5. Make it clear Theralink isn't UK-only

Current copy says "UK-based platform", "Built for UK private practice", "Encrypted and stored in the UK".

- Therapist landing (`EditorialHero`, `EditorialSocialProofBar`, `FinalCtaDark`, client `FinalCtaClient`): change to wording like "Built for private practice worldwide · UK-hosted, EU-safe data" and drop the 🇬🇧-only framing from the social-proof bar.
- Privacy section: keep the factual hosting statement ("Encrypted and stored in the UK") but add "Available to therapists and clients internationally."
- Therapist onboarding (`TherapistSignup`): add a short line under the credentials step — "Practising outside the UK? You're welcome here — enter your local regulator or registration body." Broaden the licensing-body/country placeholders beyond BACP examples, and make the license-type list show a clear "Outside the UK / other regulator" option.

## Technical notes

- Files: `src/components/layout/FeatureExplainer.tsx`, `src/components/dashboard/YourPathTodayCard.tsx`, `src/components/dashboard/DashboardHeader.tsx`, `src/pages/Landing.tsx`, `src/pages/moments/Overwhelmed.tsx`, `supabase/functions/generate-focus-plan/index.ts`, `src/hooks/useFocusActionPlan.ts`, the four landing copy files, `src/pages/TherapistSignup.tsx`, `src/config/therapistLicenseTypes.ts`.
- No schema changes; one edge function redeploy.
