# Accurate focus guidance, stable check-ins, and a professional client experience

## Today’s Focus: respond to what the person actually chose
- Keep each selected or written focus area as the source of truth throughout plan generation. “A parent ageing or dying” will remain that exact concern instead of being reduced to generic “grief” or “anxiety.”
- Use AI to create practical, situation-specific help: real-life steps and relevant TheraLink activities where they genuinely fit.
- Require every title, summary, step, and “why this fits” line to use the person’s stated concern without inventing diagnoses, emotions, or extra problems.
- Keep at least one step for every selected or written focus area, up to the existing 10-area limit. Preserve grouping and the full “View more steps” page.
- Remove stale recommendations when focus areas change, then save and reuse the new plan so returning to the dashboard does not generate different wording.
- Replace broad fallback copy with honest concern-specific wording when AI is unavailable or a suitable in-app activity does not exist.

## Quick check-in: remove the blank card and return glitch
- Cache today’s check-in state so leaving a screen and returning does not restart an empty loading block.
- Make the lookup always settle on success or failure; a slow or failed request will never leave a blank card on the dashboard.
- Restore the full in-progress quick check-in state, including whether it was expanded.
- Keep the current rule that a completed check-in disappears from the dashboard for the rest of that day.

## Professional cleanup across client-facing screens
- Preserve the current page structure, navigation, forest-green palette, and existing light theme.
- Keep the day theme clearly light; audit dark mode so text, borders, controls, cards, dialogs, and muted content remain readable and intentional.
- Standardise typography, spacing, borders, button treatment, loading states, empty states, and section hierarchy using the existing design tokens rather than redesigning layouts.
- Remove inconsistent raw colours and overly decorative or oversized presentation where they make screens feel unfinished, while keeping all workflows and content in place.
- Apply the cleanup to the client dashboard, check-in, Today’s Focus, History, Progress, Toolkit, Right Now flows, Thera chat, therapist discovery, profile, and settings.
- Keep transitions calm and stable, with reduced-motion support and no content jumps during navigation.

## Validation
- Test “A parent ageing or dying” and several other specific/custom concerns; confirm no unselected concern appears anywhere in the plan.
- Test multiple selected focus areas and confirm every one receives its own relevant steps and remains stable after opening a feature and returning.
- Reproduce the quick-check-in navigation sequence and confirm no blank placeholder remains.
- Review representative client screens in light and dark modes on phone and desktop, checking contrast, overflow, loading, and transitions.
- Type-check, run the relevant tests, inspect formatting, and deploy the updated focus-plan function.

## Technical details
- Pass exact human-readable focus labels through concern extraction, action composition, explanations, and fallbacks instead of relying on broad trigger categories.
- Update the server-side AI call using the required streaming Responses pattern and keep all prompts and credentials off the client.
- Move today’s quick-check-in lookup to the existing cached query pattern with explicit error handling.
- Limit visual changes to shared tokens and client presentation; no navigation structure or database schema changes are planned.
