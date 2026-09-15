# Theralink experience and security fixes

## What will change

### Updates, onboarding and settings
- Remove the repeating “A new version of Theralink is ready” prompt while retaining automatic service-worker activation.
- Remove the “Welcome to Theralink / Your first journey” dashboard card.
- Keep settings sections folded by default, with Account and Danger Zone open; remove “My Reflections” from More Features.
- Collapse every “What’s been on your mind?” signup group until the user opens it.

### Guided tours
- Keep real feature highlighting throughout both role tours, including Toolkit and Progress.
- Reduce each tour card to the feature name, a short purpose statement and clear controls.
- Persist the current tour step while opening a feature, then resume that same step when the user finishes, cancels or returns.
- Keep tour replay available from both client and therapist settings.

### Dashboard and moments
- Display no more than three selected focus-area chips on the dashboard, without deleting any saved choices.
- Keep incomplete quick-check-in drafts saved but reopen the card in its calm collapsed state.
- Make the Right now “All” control more prominent.
- Remove the stagnant Overthinking ring, guarantee one-tap Circuit break behavior, and keep entry/exit motion calm.

### Account security and ratings
- Add the required six-digit TOTP challenge after password sign-in whenever a verified factor exists; do not expose the app until AAL2 is reached.
- Revoke all other sessions before deleting an account so another device loses access immediately, while keeping a client-side invalid-session guard.
- Restore owner-scoped read access needed to detect an existing therapist review, so connected clients can submit or update ratings under existing RLS rules.

### Dark mode and motion
- Replace confirmed light-only surfaces and hover colors with semantic theme colors, prioritising the dashboard, check-in, moments, settings and Cold Reset.
- Preserve accessible contrast and reduced-motion support while standardising page and overlay transitions.

## Technical details
- Persist only temporary tour navigation state in session storage; existing “shown once” profile flags remain the durable completion mechanism.
- Add a narrowly scoped database migration for `therapist_reviews` SELECT privileges only; no relationship or rating eligibility rules change.
- Use Supabase MFA assurance-level, challenge and verify APIs; existing enrollment remains unchanged.
- Add global session revocation to the server-side self-delete function before user deletion.

## Validation
- Verify client and therapist tour replay, spotlighting, feature navigation and resume on desktop and mobile.
- Verify password-only access is blocked for TOTP-enabled users and a valid code reaches the app.
- Verify first-time and repeat therapist ratings, account deletion across two sessions, collapsed signup/settings, focus-area limits and quick-check-in state.
- Run affected tests, type checking and lint checks, then inspect key light/dark routes at phone and desktop sizes.
