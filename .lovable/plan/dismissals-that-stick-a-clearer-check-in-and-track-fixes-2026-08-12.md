# Dismissals that stick, a clearer check-in, and track fixes

## What's wrong (verified)

- **"We noticed" cards come back.** Dismissing an insight writes to the intelligence profile table, but that table only has a read policy in the database — the write silently affects zero rows, so the card returns on every refresh.
- **Saved work comes back.** Tool items are correctly retired, but track items are remembered by a key that includes the current module. As soon as the next module becomes the "resume" target, the key changes and the same track reappears. The database shows two stored keys for the same track already.
- **Connection requests send no email.** Requests made from a therapist's public profile page insert the request only; no notification email is triggered. (The therapist directory path does send one.)
- **Scroll position resets.** The dashboard saves and restores from session storage, but the scroll listener keeps saving while the page is still short during load, overwriting the saved offset with a small value.
- **React error after track feedback.** Root cause not yet confirmed. The first step is to reproduce the "Did this help today?" flow in the browser and read the un-minified error before changing anything.
- **Discoverability toggle flips back.** The toggle itself uses the correct protected write path, so the revert is coming from somewhere else writing the same columns. This needs to be traced before a fix; the plan includes re-reading the saved value after each write so the UI can never show a state the database didn't accept.

## What gets built

### 1. Dismissals that never come back
- Move insight dismissals off the read-only profile column onto the existing dismissals store, the same one saved work uses.
- Give track saved-work items a key based on the track itself, not the current module, so progressing through modules can't resurrect a retired item.
- Same treatment for the "Thera wants to ask you something" card: it disappears the moment it is clicked (not only when dismissed), and stays gone.

### 2. Quick check-in, reorganised
- Clear three-part rhythm: mood faces, then "What's on your mind?" (replacing "What's carrying you?"), then log.
- The chip list becomes customisable: users can add their own, and their choices are remembered and shown first next time.
- Bigger tap targets, tidier spacing, selected state that reads clearly.

### 3. One privacy line everywhere
- Change the shared privacy note to just "Theralink is private to you." Remove the therapist-sharing sentence app-wide.

### 4. Track module layout and depth
- Reorganise the module screen into a consistent reading order: what this is, what to do, practice, then mark complete — with clear section headings and breathing room. Same structure applied to the toolkit tool pages.
- Expand the guided track content so each module has fuller explanation, a worked example, and a concrete practice rather than a short paragraph.

### 5. Track feedback error
- Reproduce in the browser, read the real error, fix the actual cause, and re-run the flow to confirm the feedback saves and moves to the next module.

### 6. Therapist connection emails
- Send the connection-request email from every path that creates a request, not just the directory, using the existing template and email queue.

### 7. Discoverability toggle
- Trace what re-writes the listing columns, route every discoverability write through the protected path, and confirm the switch by reading the stored value back after saving.

### 8. Dashboard scroll
- Stop saving scroll while a restore is in flight, keep the last offset in memory as well as session storage, and hold the restore until the page is tall enough. Returning from any feature lands exactly where the user left off.

## Technical notes

- Insight dismissals: `useUserIntelligence.dismissInsight` switches to `recordDismissal('intelligence', signature)` / `loadDismissedKeys`, dropping the `user_intelligence_profile.dismissed_insight_ids` update path.
- Saved work: `savedWorkSignature` uses `kind|stableId` (track id for tracks, tool row identity for tools) instead of the module-bearing route.
- Scroll: `useScrollRestoration` gets a restoring guard plus a module-level offset map alongside `sessionStorage`.
- Connection email: `TherapistProfilePage` (and any other insert site) invokes `send-transactional-email` with `therapist-new-connection-request` and an idempotency key derived from the request row id.
- No schema changes required; the `dismissals` table already has the right unique constraint and policy.
