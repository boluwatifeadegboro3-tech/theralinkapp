# Silent updates, cleaner onboarding and saved work, and crash prevention

## 1. Updates that never interrupt someone

- Keep checking for new Theralink versions quietly in the background.
- Remove every automatic reload path. An open check-in, reflection, or other activity will never refresh itself.
- Stop a newly downloaded service worker from taking control of an already-open session. The new version becomes active on the next natural app opening instead, with no banner or prompt.
- Keep the current version’s files available for the lifetime of an open session so moving to another page cannot mix old and new files.

## 2. Remove the circled post-check-in blocks

From the completed check-in screen, remove both circled sections entirely:
- “Your check-in is saved / Read the full conversation”
- “A validated wellbeing check / WHO-5”

The saved check-in data, “What I heard,” personalised steps, feedback, and safety pathway remain unchanged.

## 3. Make role choice inclusive

- Remove the circled warning about emailing to change account type.
- Change the Client description to: **“I want to understand how I feel and find support that fits me.”**
- Keep the Therapist option and the role-selection behaviour unchanged.

## 4. Rebuild “Your saved work” in the selected calm-sage direction

Use the chosen layout while keeping Theralink’s existing fonts, semantic colours, dark mode, and 0.75rem corner system:
- Give the heading, item count, and fold control clear separation.
- Present each item as one tidy row with title, preview, and source grouped together.
- Keep opening the saved item as the primary action; place **Done** and remove as compact, clearly labelled secondary actions.
- Make “See all” a clean footer link.
- Apply the same information hierarchy to the full Saved Work page so the two views feel consistent.
- Preserve all existing deep links, durable Done/remove behaviour, and saved-work data sources.

## 5. Prevent the generic error screen

The reported error occurs in a lazy-loaded page path while deployment files can change underneath an already-open app. The current automatic recovery does not catch that React lazy-load failure and its only fallback asks the user to refresh.

- Add a safe lazy-page loader that validates imported pages and retries a failed file fetch without refreshing the document.
- Cover every lazy-loaded page consistently, including background preloads.
- Route recognised deployment-file failures into an in-place retry or calm navigation fallback, never `window.location.reload()`.
- Update the error screen so recovery actions do not contradict the no-self-refresh rule.
- Preserve genuine errors for diagnosis rather than hiding them in a reload loop.

## Validation

- Complete a check-in and confirm the two circled blocks are gone while the check-in remains saved and recommendations still work.
- Confirm the role screen has the new general-purpose Client copy and no circled warning.
- Check the selected Saved Work layout on phone and desktop, in light and dark modes, including open, Done, remove, fold, and See all.
- Simulate a changed or failed lazy page file and confirm Theralink recovers without refreshing or showing the generic error page.
- Verify update installation never reloads an active page and a newly opened app uses the latest available version silently.

## Technical notes

- Main areas: completed check-in result, role selection, dashboard/full Saved Work views, shared lazy import handling, error boundaries, PWA registration, and Workbox lifecycle settings.
- No database changes are required.
