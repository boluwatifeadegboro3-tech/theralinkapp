## Plan

1. **Fix check in recording**
   - Rework the record button so microphone capture starts reliably from the user gesture on mobile.
   - Add clear states: recording, transcribing, blocked microphone, and retry.
   - Avoid silent failures when permission is denied or the recording is too short.
   - Keep the typed and transcribed text in the same answer field.

2. **Make the check in truly adaptive**
   - Analyze what the user writes or records after the first screen.
   - Use that analysis to preselect or suggest mood words, emotional themes, intensity, stress, and the next question.
   - Store the full check in context, not just a short reflection.
   - Fix the current save error by updating the database constraint that still rejects the new `flow_v1` check in mode and by removing stale text length constraints that conflict with the newer flow.

3. **Fix the body map hit zones**
   - Separate chest and shoulders into non-overlapping tap areas.
   - Make chest taps select chest, shoulder taps select shoulders, and stomach taps select stomach.
   - Add accessible labels for each zone.

4. **Transfer check in context into Thera**
   - When the user taps **Talk to Thera about this**, open Thera with the completed check in summary already injected.
   - Thera should start with that context so the user does not have to repeat what they wrote, recorded, felt in their body, or selected.
   - Pass this through the existing chat function securely by check in ID and authenticated user ownership.

5. **Upgrade check in history**
   - Load the newer check in fields: opening answer, mood words, body zones, one sentence, reflection, voice used, and time band.
   - Make check in cards more detailed while staying minimal.
   - Expand the entry dialog into a richer check in summary: what was said, what was heard, body location, mood/stress/intensity, and whether voice was used.

6. **Fix profile vs settings navigation**
   - Add a real `/settings` route that opens the settings-focused version of the existing account page.
   - Keep `/profile` focused on profile/account identity first.
   - Update the dashboard menu so **Profile** and **Settings** no longer land in the exact same place.

## Technical notes

- Files to update: `src/pages/CheckInFlow.tsx`, `src/pages/SupportChat.tsx`, `src/hooks/useSupportChat.ts`, `supabase/functions/support-chat/index.ts`, `src/pages/History.tsx`, `src/components/history/CheckinCard.tsx`, `src/components/journal/EntryDetailDialog.tsx`, `src/components/dashboard/DashboardHeader.tsx`, and `src/App.tsx`.
- Backend migration: update `check_ins` constraints to allow the current conversational flow mode and preserve the new longer text fields.
- I will validate by testing the check in flow, body zone clicks, save path, Thera handoff URL/context, and menu routes.