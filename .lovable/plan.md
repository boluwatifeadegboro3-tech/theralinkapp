# Make the Thera tone link open the right settings section

## What's wrong

In the Thera chat, the "Adjust tone and pronouns" link goes to the Profile page. But "How Thera speaks to you" only exists on the Settings screen, so the link lands somewhere that doesn't contain that section and nothing opens.

## The fix

- Point the link at the Settings screen's tone section instead of the Profile page.
- On arrival, the "How Thera speaks to you" section opens expanded and the page scrolls straight to it.
- Make the scroll reliable: wait until settings data has loaded and the section has expanded before scrolling, instead of scrolling on first paint only.

Nothing else on the chat screen or the settings layout changes.

## Technical notes

- `src/components/support/SupportChatContainer.tsx`: change the link target from `/profile#tone` to `/settings#tone`.
- `src/pages/Profile.tsx`: the `#tone` anchor and `defaultOpen` already exist but only render when `isSettingsPage` is true. Keep those; replace the single-`requestAnimationFrame` hash-scroll effect with one that retries briefly (or runs after loading completes) so the target exists when it fires.

---

# Return to the check-in's recommended steps

## What's wrong

After a check-in, Theralink shows a short list of recommended next steps. Picking one opens that tool or screen, but when the person finishes it or taps back/cancel, they land on the dashboard. The rest of the recommended steps are gone, so the check-in feels unfinished.

## The fix

- When someone opens a recommended step from a check-in, remember where they came from.
- Back, cancel, or finishing that step returns them to the same recommended-steps screen for that check-in.
- Steps they already completed are shown as done, so they can pick the next one or choose "I'm finished" to go to the dashboard.
- Only "I'm finished" (or leaving the app) clears the plan; the dashboard's resume banner keeps working as it does today.

## Technical notes

- `src/pages/CheckInFlow.tsx`: `onPickStep` currently does `navigate(step.route)`. Append a return marker (for example `?from=checkin:<checkInId>&step=<stepId>`) and keep the plan reachable via a route like `/check-in?plan=<checkInId>` that renders the steps view directly.
- The steps screen should rehydrate from the saved check-in id (same source `setActiveCheckInPlan` / `ResumeCheckInBanner` uses) rather than only from in-memory state.
- Destination screens already use `SmartBackButton` / `useSmartBack`: when a `from=checkin:` marker is present, back should resolve to the steps route instead of the generic dashboard fallback; same for each tool's own "cancel"/"done" handler.
- Track completed step ids per check-in (local storage keyed by check-in id is enough) so returning shows them ticked off.
