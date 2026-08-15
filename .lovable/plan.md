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
