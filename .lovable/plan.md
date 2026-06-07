## Plan

1. **Remove the circled dashboard card**
   - Stop rendering `BestNextStepCard` directly under the Journey pill on the dashboard.
   - This keeps the Journey pill as the only first-screen guidance surface, matching your “keep the Journey pill” direction.

2. **Make every Journey item a link**
   - Update the expanded Journey pill so every unfinished step is tappable, not only the next step.
   - Keep completed items visually checked/struck through and non-actionable.
   - Keep the arrow affordance on unfinished items so it is clear there is always somewhere to go.

3. **Mark journey steps complete after the user does them**
   - Keep existing completion checks for check-in, grounding/tool use, and journal writing.
   - Keep the Circle step completion via visiting `/circles`.
   - Ensure the expanded pill refreshes/checks state after users return so completed actions get marked like the others.

## Technical notes

- Main files to change: `src/pages/Dashboard.tsx` and `src/components/dashboard/JourneyPill.tsx`.
- No database changes are needed.