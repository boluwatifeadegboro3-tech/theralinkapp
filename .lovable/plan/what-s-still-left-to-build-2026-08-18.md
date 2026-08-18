# What's still left to build

A verified status against the two open plans (the Aug 17 six-workstream rebuild and the Aug 12 "what's still outstanding" list), checked against the live code — not just the plan docs.

## Confirmed done (no action needed)
- **Progress page rebuild**: `ProgressOverview` renders Week/Month/Year ranges, today's vitals (mood, sleep, energy, stress), per-metric trend cards with direction hints, check-in heat grid, assessment trend cards, and a "pattern we noticed" card. `Growth.tsx` adds the verdict, wellbeing score, recovery, wins, track progress, journey months, and share-with-therapist.
- **Score direction labels**: `scoreMeta.ts` defines direction + bands once; consumed everywhere a number appears.
- **Adaptive check-in**: `adaptivePrompts.ts` + `nextSteps.ts` produce context-aware questions and rule-based recommended steps that each carry a real route.
- **Check-in plan return**: `planReturn.ts` keeps you tethered to the remaining steps after back/cancel.
- **Welcome email**: role-specific (distinct therapist vs client bodies).
- **Durable dismissals + scroll restoration**: shipped earlier.
- **Today's Focus per-day reset**: `daily_focus` rows are keyed by calendar date + time band; no carry-over.

## Still outstanding

### A. Check-in intelligence (3 items)
1. **"What we heard" is not a synthesiser.** `PostCheckinSuggestion` renders a generic suggestion list keyed to mood/stress/tags. The spec wants it to *synthesise* — name the pattern, the likely driver, and what it means — derived from what the user actually said/selected, not echo their sentence back.
2. **No step→route test.** The spec asked for a test asserting each recommended-step id maps to a route that exists. None exists.
3. **Check-in plan not persisted to Saved work at creation.** The plan should be written to `user_tool_entries` at generation time so it's recoverable without the floating back chip; confirm and add if missing.

### B. Today's Focus
4. **Dedupe is too shallow.** `generate-todays-focus` excludes only the last 3 themes/openings. The spec wanted ~10 so distinct days don't become reworded repeats. Extend to ~10 and confirm strict local-midnight reset.

### C. Founder view (2 items)
5. **Live activity still rendered.** `FounderActivityFeed` is imported and rendered (line 404). The spec said remove it.
6. **"Signed up from" attribution.** Confirm every signup resolves to a named source — never "Other"/"Unknown" — falling back to recorded referrer/campaign, and that AI insight copy is sanitised of "AF"/placeholder artefacts.

### D. Therapist application & connection (3 items)
7. **Admin review + email alert.** Verify the admin review screen shows every submitted field and that an email alert fires on each new application.
8. **Connection-request "Review request" link.** It currently opens a loading screen; fix the target so it lands on the requests view, and fix the route's auth handling.
9. **Disconnect-from-therapist.** Confirm it works reliably from the client side (no clear client-side handler found — verify and fix).

### E. Older outstanding items (Aug 12 plan)
10. **Role-specific plain-English tool guides** — Client tools guide and Therapist tools guide, reachable from each role's dashboard. Not built.
11. **Notifications & requests clean-up** — suppress duplicate notification rows from session/connection requests, replace unlabelled tick/cross with "Mark read"/"Dismiss", group by recency, and complete the session-request acceptance flow (client sees Approved, session appears, pending row clears on both sides).
12. **Tablet (md) layout pass** — desktop lg+ multi-column shell is done, but client shells and the therapist workspace still cap at phone width on tablets. Widen containers / pair sections side-by-side at md only; phone untouched.
13. **Spot-checks** — confirm the guided-track "Did this help?" crash is gone after marking a module complete, and that saved-work items are keyed by module (not track) so completed items never reappear.

## Proposed order
1. **A** — "What we heard" synthesiser, step→route test, saved-work persistence.
2. **C** — Founder live-activity removal + attribution hardening.
3. **B** — Today's Focus dedupe to ~10.
4. **D** — Connection-request email link + disconnect verification.
5. **E** — Role guides, notifications clean-up, tablet pass, spot-checks.

## Technical notes
- The "what we heard" synthesiser reuses the existing `generate-focus-plan`/Gemini edge pattern: feed the check-in's mood, stress, body zones, mood words, themes, and one-sentence into a prompt that returns pattern + driver + meaning, rendered via `cleanAiText`.
- Step→route test lives at `src/lib/checkin/__tests__/nextSteps.test.ts`, asserting every `NextStep.route` from `buildNextStepsPlan` resolves against the app's route table.
- Today's Focus dedupe change is a one-line threshold edit in `generate-todays-focus` (`last3Themes` → `last10Themes`) plus the opening/instruction sets.
- Founder attribution: enforce a non-null source at capture in `signupAttribution.ts` and a DB-side default; sanitise `section_insights` strings before display.
- Connection-request link: point `openUrl` at `/therapist?tab=requests` (or the deep-link param the workspace already honours) instead of a bare root URL.
