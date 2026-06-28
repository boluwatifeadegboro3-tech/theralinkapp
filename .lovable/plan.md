# Six small fixes

## 1. "Read a Companion" 404
`src/components/moments/MomentReflection.tsx` links to `/companions`, which has no route registered in `src/App.tsx`. Repoint that button to `/library` (the actual home of guided reads). Also update `TodaysPlanCard`'s `/companions` → `/thera` shim to point to `/library` so any cached plan stays consistent.

## 2. Back button taking the user "all the way back"
Audit every back button. Anywhere a screen still uses a hard `Link to="/dashboard"` or `navigate('/dashboard')` for the back chevron (History, Memory, Notifications, Library, FocusAreas, Profile sub-pages, Sit, Reflect, EveningRitual, EmergencyCalm, moments shells), swap to `SmartBackButton` / `useSmartBack` so it calls `navigate(-1)` when in-app history exists and only falls back to `/dashboard` on deep links. This is the only behavior change — no new history logic.

## 3. Today's Focus must update with everything
Right now the card refreshes on focus-area edits and on the `theralink:checkin-saved` event. Extend `useTodaysDailyFocus`:
- also listen for `theralink:journal-saved`, `theralink:reflection-saved`, `theralink:life-context-saved`
- dispatch those events from `JournalNewEntry`, `Reflect`, and `YourPathTodayCard` save handlers
- each event triggers `load({ force: true, preserveHeader: true })` so steps adapt without reshuffling the heading mid-day

Theme + opening line still only change once per local day (midnight tick already handled).

## 4. Ground / Moment tap hint (image 1)
On `src/pages/moments/Ground.tsx` the "tap the active card when you're ready" line is barely visible and the active card has no obvious affordance. Replace with:
- inline chevron (›) inside the active card, right side, pulsing softly
- a short label on the active card reading "Tap when ready"
- bump the helper line below to the warm accent color (`#a85a3e`) at higher opacity so users actually see the instruction

Apply the same "tap to continue" affordance pattern to the other moment sequences that use a stepped tap (Spiralling, Overwhelmed, FarAway, Anger, Grief) where the same ambiguity exists.

## 5. "MOOD CHECK IN" eyebrow color (image 2)
In `src/components/history/CheckinCard.tsx` the eyebrow currently uses `MUTED` (`#9e9889`) which reads as washed-out tan. Switch it to the Forest Green brand token at a softer weight (`#2d4a3e` at ~70% via `rgba(45,74,62,0.7)`) and tighten letter-spacing so it reads as a real label. Mirror the same change in `JournalCard` so the timeline labels feel intentional.

## 6. "Theralink" wordmark coloring
Confirm intent with one inline question in the plan: the user asked Theralink itself to be "properly coloured." I'll apply Forest Green (`hsl(152 45% 38%)`) to every inline `Theralink` brand word that currently inherits muted ink — specifically inside History's "A quiet record of what you noticed" header area, the Today's Focus card header, and `TheralinkNoticeCard`'s eyebrow. The logo SVG itself stays unchanged.

## Out of scope
No database changes, no edge-function changes, no copy rewrites beyond the affordance label, no layout reshuffles.
