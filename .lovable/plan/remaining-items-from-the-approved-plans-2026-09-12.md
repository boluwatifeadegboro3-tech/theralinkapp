# Remaining items from the approved plans

## Already done (verified in code)
- "Open chat" on a connected therapist profile now opens your own therapist page and conversation, not the therapist console.
- Message notifications open the correct conversation.
- "My therapists" works with several connected therapists and no longer says "no therapist connected" while loading.
- Check-in history is now "Your history" with Check-ins, Journal, Reflections and Evening ritual sections, and past check-ins open as check-ins, not journal entries.
- Evening ritual saves correctly and confirms "Saved to your history".
- "Save as a reflection" on moments now saves and confirms, and finished moments drop off "Your saved work".
- Pop-ups (welcome tour, two-week recheck, week-four reflection) no longer stack — one at a time.
- Adaptive AI opening question for check-ins is built and wired in.
- The missing storage for check-in detail (sleep, energy, follow-up answers) and crisis risk flags now exists — these were silently failing before.
- Public therapist profile shows years of practice and an approved-only verified badge; no "verification in progress" or credentials.
- Landing Features/FAQ links work, "Early access" removed, disclosure 404 links fixed.

## Still to do

### 1. Finish the adaptive check-in
- Deploy the new daily-question function (it is written but not live yet).
- Make "What we heard" after a check-in reflect what you actually recorded, so an okay day never reads as a struggle.

### 2. Quick check-in keeps its place
- Opening "more details" and coming back without saving must not lose the quick check-in card.

### 3. Therapist sees the client's picture on connect
- When a client who has been using Theralink alone connects a therapist, the therapist immediately sees focus areas, recent check-in trend, patterns and anything the client chose to share.

### 4. Everything feeds Progress
- Tag activities from tools, moments, reflections and focus actions to their theme so Progress and patterns pick them all up.

### 5. First-run and update banner
- Confirm the welcome tour shows once only and "Your first journey" disappears for good once its four steps are done.
- Stop the "new version is ready" bar reappearing after it has been dismissed for that version.

### 6. Policy and smaller items
- Trust page claims audit (two-step login, session control, new-device wording).
- Verify the month-in-review graphic and weekly feedback strip on Progress.
- Add the subscription-success pop-up to the one-at-a-time queue.

### 7. Security clean-up and live test
- Resolve or formally justify the outstanding database linter warnings.
- Run a live two-account test (client and therapist) covering requests, chat, notifications and history.

## Technical notes
- Deploy `supabase/functions/generate-checkin-question` (already wired at `src/pages/CheckInFlow.tsx:588`).
- "What we heard" summary lives at `src/pages/CheckInFlow.tsx` (~line 2200) and the `personalize-checkin-next-steps` / summary edge functions.
- Quick check-in draft state: `src/components/dashboard/QuickCheckInCard.tsx` — persist the expanded state and draft so back-navigation restores it.
- Therapist client context: reuse `get_client_profile_for_therapist`, `get_client_checkins_for_therapist` and focus-area data in the therapist client overview.
- Theme tagging writes to `check_in_dimensions` / `user_tool_entries` so Progress can group by theme.
- Update banner dismissal key lives near the service-worker update logic; first-journey state in `src/components/dashboard/FirstJourneyCard.tsx` and `useFirstDayChecklist`.
