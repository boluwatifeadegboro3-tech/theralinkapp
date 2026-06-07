The user wants the JourneyPill to be the single onboarding tracker on the dashboard. The "Finish setting up your space" card from BestNextStepCard currently duplicates that role when the first-day checklist is incomplete.

Change:
- In `src/hooks/useBestNextStep.ts`, remove the onboarding branch (the `if (!checklist.loading && !checklist.dismissed && checklist.completed < checklist.total)` block) so the BestNextStepCard falls through to the next non-onboarding priority (session, grounding skill, check-in, journal, evening ritual, or steady-state rotation).

What stays untouched:
- The JourneyPill component and its visibility logic
- All other BestNextStepCard priorities
- Dashboard layout and all other cards
