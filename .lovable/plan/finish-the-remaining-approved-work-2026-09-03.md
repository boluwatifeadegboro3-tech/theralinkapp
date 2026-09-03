# Finish the remaining approved work

## 1. Adaptive check-in (largest piece)
- First-ever check-in asks the generic opener "What's been on your mind?"; once enough history exists, questions personalise to the user's focus areas, tags and recent entries.
- Every option question allows multiple selections plus a custom typed answer.
- If the user starts feeling good/okay, skip "How long has this been going on?" and "How manageable does this feel?" and shift the flow toward maintenance rather than improvement.
- After "What we heard", next steps are AI-generated: a mix of real-life actions addressing what the user wrote and in-app Theralink actions, always aimed at improving or maintaining their wellbeing score.
- "Same or worse" after a step yields fresh, different actions each time; crisis support is only suggested after three consecutive same/worse outcomes.
- "Done for Today" stays the single obvious exit.

## 2. Trust page claims audit
- Verify each claim on Security & Privacy (session control / sign out other devices, TOTP two-step verification, new-device alerts, per-entry sharing, retention). Implement what's feasible in-app; remove or reword anything not backed by a real feature.

## 3. Therapist sees existing client context on connection
- When a client with prior history connects a therapist, the therapist's client view immediately shows recent check-ins, wellbeing trend, focus areas, patterns and shared entries, subject to the client's sharing choices.

## 4. Your month in review
- A monthly summary card (headline stats, mood/wellbeing trend, streaks, standout patterns) rendered as a clean shareable graphic via canvas; share via Web Share API with download fallback. No free text in the image.

## 5. Weekly feedback loop
- A slim inline strip at the end of the Progress page, shown at most once a week, dismissible, 2–3 questions, persisted to the feedback table. Never a modal.

## 6. Theme-token sweep
- Replace remaining hardcoded colors (Founder, ColdReset, dashboard cards, any others found) with semantic tokens so dark mode works everywhere.

## Technical notes
- `src/pages/CheckInFlow.tsx` + `src/lib/checkin/` for adaptive flow; extend `generate-focus-plan` / a new edge function for post-check-in step generation.
- `src/pages/SecurityPrivacy.tsx` claim list; session control may reuse existing signOut-all refresh-token revocation if available.
- Therapist client view: existing `therapist_clients`-gated queries; confirm RLS already permits reads and just wire the UI.
- New `MonthInReview` component on Progress page, canvas render like `ShareableProgressCard`.
- Weekly feedback: reuse `user_feedback` table or dedicated weekly table; track last-shown per user.
