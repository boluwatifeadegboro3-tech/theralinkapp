# Reliable startup, accurate focus guidance, stable check-ins, and a professional client experience

## First priority: stop the endless startup loader
- Make app startup always settle even when session restoration, profile loading, role loading, language loading, or the network fails. A rejected or stalled request must not leave the TheraLink wordmark on screen indefinitely.
- Add bounded recovery around the initial session check and profile requests, while preserving a valid signed-in session and never forcing a page refresh.
- If account details cannot load, show a calm retry/sign-in screen instead of an endless loader; public pages must remain available.
- Verify cold starts, returning signed-in sessions, signed-out visits, slow/offline conditions, and two-step-verification sessions on the published domain.

## Search result cleanup
- Prevent any application-error screen from being indexable and give it an explicit TheraLink error title only while it is visible.
- Confirm public pages expose stable titles, descriptions, canonical links, and crawlable content without depending on a successful signed-in app startup.
- Remove obsolete or private/error URLs from the sitemap and ensure the intended public pages are the only candidates for search sitelinks.
- Replace the outdated search description with TheraLink’s current inclusive positioning for people generally and therapists, without implying every client is in therapy.
- After deployment, request re-crawling of the homepage and affected URLs in Google Search Console; Google controls the final sitelinks, so the stale “Unexpected Application Error!” entry may take time to disappear.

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
- Open the app repeatedly as signed in and signed out, including throttled/offline starts, and confirm it never remains on the loader.
- Confirm error pages carry `noindex,nofollow`, public metadata is correct, and the sitemap contains no error/private destinations.
- Test “A parent ageing or dying” and several other specific/custom concerns; confirm no unselected concern appears anywhere in the plan.
- Test multiple selected focus areas and confirm every one receives its own relevant steps and remains stable after opening a feature and returning.
- Reproduce the quick-check-in navigation sequence and confirm no blank placeholder remains.
- Review representative client screens in light and dark modes on phone and desktop, checking contrast, overflow, loading, and transitions.
- Type-check, run the relevant tests, inspect formatting, and deploy the updated focus-plan function.

## Technical details
- The current startup path can leave `loading` true because initial session/profile work has no guaranteed error/finally completion; make this lifecycle explicit and recoverable.
- Search-result changes cover metadata, robots directives, sitemap hygiene, and a re-crawl request; they cannot directly dictate Google’s sitelink selection.
- Pass exact human-readable focus labels through concern extraction, action composition, explanations, and fallbacks instead of relying on broad trigger categories.
- Update the server-side AI call using the required streaming Responses pattern and keep all prompts and credentials off the client.
- Move today’s quick-check-in lookup to the existing cached query pattern with explicit error handling.
- Limit visual changes to shared tokens and client presentation; no navigation structure or database schema changes are planned.
