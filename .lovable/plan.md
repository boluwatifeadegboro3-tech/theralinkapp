# Therapist connections, saved history, and the rest of the outstanding list

## 1. "Open chat" sends clients to the therapist console
Confirmed: the connected banner on a therapist's public profile sends people to `/therapist`, which is the therapist-only console. That is why it hangs and then shows a therapist dashboard.

- Send clients to their own therapist page instead, opening the conversation with that specific therapist.
- Same fix for the notification about a new message from a therapist, so it opens the right conversation rather than an empty page.

## 2. "No therapist connected" when a therapist is connected
The connections themselves are fine in the database (7 active links), so the cause is not yet confirmed. First step is to reproduce by opening the therapist page and the message notification while signed in, then fix what the reproduction shows (most likely the page loading before the account is ready, or the message tab being opened before the connection list arrives).

## 3. My therapists
- When someone is connected to more than one therapist, show a clear "My therapists" list; picking any one loads that therapist's page, chat, sessions and exercises.
- Never show the "no therapist" message while the list is still loading.

## 4. Two cards on top of each other
Introduce a single queue for dashboard pop-ups (welcome tour, two-week re-tune, day-14 recheck, week-4 reflection, subscription success). Only one can be on screen; the next appears only after the current one is answered or dismissed.

## 5. Evening ritual cannot save
Confirmed cause: the evening ritual saves with a type the database does not allow, so every save is rejected. Allow the ritual (and reflections) as valid entry types, then confirm saving works.

## 6. History that holds everything
- Rename "Check-in history" to "Your history".
- Four groups: Check-ins, Journal, Reflections (anything written in tools or elsewhere), Evening ritual.
- Everything a person writes anywhere saves into history and can be reopened.
- After anything is completed or saved, show a short confirmation that it has been saved to history, with a link to it.

## 7. Saved work should not keep finished things
Anything already worked through — for example a moment you followed the steps for and then rated — drops off "Your saved work". Only genuinely unfinished work stays.

## 8. Today's focus keeps up with the day
The focus actions refresh as the day moves on, so a morning action (curtains, water on waking) is replaced by something that fits the afternoon or evening, without the person doing anything.

## 9. Everything feeds progress
Every activity and mood recorded anywhere in Theralink is tagged to its theme and counted in the progress view and patterns.

## 10. Therapist greeting and title
The greeting uses the title the therapist chose at sign-up, editable in their profile, never a default "Dr".

## 11. Remaining items from the earlier list
- Crisis support block on the final check-in step (the switch exists, the block is not drawn yet).
- Deploy the updated check-in steps function.
- Trust page claims audit (two-step login, session control, new-device claims).
- Therapist sees the client's existing picture as soon as they connect.
- "Your month in review" shareable graphic on Progress.
- Weekly feedback strip on Progress.
- Colour-token sweep on the founder view, cold reset and dashboard cards.

## Technical notes
- `src/pages/TherapistProfilePage.tsx` line 251 navigates to `/therapist`; route to `/my-therapist?connection=<therapist_clients.id>&tab=messages` and have `MyTherapist.tsx` read that param to preselect the connection and open `ChatDrawer`.
- `src/components/notifications` / `Notifications.tsx` map already points `therapist_message` at `/my-therapist?tab=messages`; add connection preselect and verify the empty state is not rendered while `loading` or before `selectedId` resolves (`MyTherapist.tsx` 407-443).
- Pop-up queue: a small context/hook consumed by `AppTour`, `Day14RecheckModal`, `Week4ReflectionModal`, focus re-tune prompt and `SubscriptionSuccessModal`, rendered from `Dashboard.tsx` 326-337.
- Evening ritual: `check_ins_mode_check` currently allows `guided|dump|voice|quick|flow_v1`; `EveningRitual.tsx` inserts `mode: 'evening_ritual'`. Migration to extend the constraint with `evening_ritual` and `reflection`.
- History: `src/pages/History.tsx` filter type becomes four tabs driven by `entry_type`/`mode`; reuse `CheckinCard`/`JournalCard` plus a reflection card.
- Saved work: extend `useSavedWork.ts` to exclude entries with a recorded outcome/completion, and record completion when a moment/steps flow finishes.
- Today's focus: `useDailyFocus.ts` already keys rows on `time_band`; ensure regeneration on band change and that stale morning actions are replaced.
- Progress tagging writes theme tags on `user_tool_entries`/activity rows.
