# Guided-track links, a cleaner check-in, and real product tours

Three things: fix the 404 from the Progress page's guided tracks, tidy the "What's on your mind?" area, and give new clients and therapists a full walkthrough of every feature.

## 1. Guided tracks 404 (confirmed cause)

The Progress page's "Your guided tracks" card sends people to `/tracks/<track id>`. That address does not exist — the app only has `/tracks`, which opens a specific track through query parameters. So every tap 404s.

Fix: point each card at the real destination (`/tracks?trackId=...`, opening that track's detail view directly), and make the Tracks page open a track when it receives a track id on its own, not only when a module id is supplied too. Also register the deep link in the app's route-validation list so future suggestions to a track resolve instead of being dropped.

## 2. "What's on your mind?" clean-up

Same card, second image. Keep the wording, tidy the layout:

- Put the label and the "Optional" note on one clean line with a little more breathing room from the mood row.
- Lay the topics out as an even, wrapping grid rather than a ragged run, so rows line up and "Nothing specific" no longer looks stranded.
- "Nothing specific" moves to the end and reads as a distinct, quieter option; selecting it clears any other picks.
- "+ Add your own" sits on its own line, aligned with the grid, in the same pill size as the topics.
- Selected pills get a solid forest fill with a check, so selection is obvious at a glance.
- Slightly tighter gap between the topic block and the "Log it" row.

Phone layout stays a two-per-row grid; wider screens get three per row.

## 3. Full tours for both roles

There is a tour component built (client and therapist step sets) but nothing on the app ever displays it — that is why new users never see a walkthrough. The therapist side currently shows a separate, much shorter 6-card tour instead.

Plan:

- Show the walkthrough automatically on first arrival at the client dashboard and at the therapist workspace, retire the short therapist tour, and remember completion per user so it never nags. "Replay the tour" stays available from Settings (clients) and Profile (therapists).
- Add a progress bar, Back, Skip and step count, and keep it dismissible.

Expand the client tour to cover every feature, one short screen each: home and the daily plan, quick and full check-in, Right now moments, Thera (the AI companion) and what it remembers, journal and reflections, the toolkit, guided tracks, everyday support and evening ritual, saved work, progress and the wellbeing score, assessments, peer circles, connecting with a therapist and what they can and cannot see, notifications and requests, privacy and safety, and settings including how Thera speaks to you.

Expand the therapist tour similarly: workspace overview, clients list and priority flags, adding clients (link, email, external), requests, sessions with Today/Upcoming/Past and video, session prep digest, notes, assignments and assessments, messaging, insights and analytics, availability, public profile, discoverability and verification, billing and plan limits, and settings and notifications.

Both tours end on a concrete next action (client: do a check-in; therapist: complete your profile).

## Technical notes

- `src/components/growth/TrackProgressCard.tsx` navigation target; `src/pages/Tracks.tsx` deep-link effect; `src/lib/appRoutes.ts` pattern list.
- `src/components/dashboard/QuickCheckInCard.tsx` presentation only — no change to what is stored.
- `src/components/onboarding/AppTour.tsx` step arrays plus mounting in the client dashboard and `src/pages/Therapist.tsx`; remove `TherapistOnboardingTour` usage. Completion stored on the profile (reusing the existing tour-completed field pattern) with a local fallback, so it survives across devices.
