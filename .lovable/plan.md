# Platform fixes: theme, moderator console, policies, Thera UI, sharing

## 1. Theme and appearance
- Default theme becomes Light (system preference no longer forces dark on first load). Light / Dark / System remain selectable in Settings > Appearance; a saved choice still wins.
- Thera chat gets the layout from the reference image, rendered in the light theme: back link on the left, Crisis shield on the right, "Thera / Private to you" row with edit and history icons, large centered serif headline, one-line personalised greeting, "Adjust tone and pronouns" link, rounded pill composer with mic and send, and the small disclaimer line beneath.

## 2. Check-in vs journal history
Give each type its own presentation rather than one shared card: check-ins show mood, tags and score movement in a compact clinical row; journal entries show title, snippet and word count. Tabs stay, but the two lists no longer look identical, and each opens its matching detail view.

## 3. Moderator console
The console silently shows nothing because the queries fail and errors are discarded. Fix by surfacing query errors, then correcting the access path for the moderator role on risk flags, circles, moderation logs and strikes so an assigned moderator sees real data (and an honest empty state when there is genuinely nothing).

## 4. Therapist profile in Find a Therapist
- Remove the "Verification in progress" line and the credentials block from the client-facing profile. Only a confirmed verified badge appears; unverified profiles simply show nothing there.
- Show years of experience prominently on both the directory card and the profile.
- Fix the profile action that currently does nothing (request / connect) so it completes end to end.

## 5. Trust page controls (image 3)
Audit each claim in the security list and make it real or remove it: session control (sign out other devices), two-step verification entry point, new-device sign-in alerts, per-entry sharing, inactive-account retention. Anything not implemented is removed from the page rather than left as an unbacked claim.

## 6. 404 links
`/.well-known/security.txt` and the vulnerability-reporting link currently fall through to the app's 404 route. Serve the well-known file correctly and point every "responsible disclosure" and "report a vulnerability" link at a working destination.

## 7. Safeguarding and AI Transparency alignment
Therapist alerting stays on and is documented honestly. Both pages will state: what triggers a risk flag, that the connected therapist receives a notification, that this is best-effort and not real-time monitoring, expected timing, that no one is watching messages live, and what to do in an emergency instead.

## 8. Global crisis resources on policy pages
Policy pages stop hardcoding UK numbers. They use the same manual country selector as the app (no location collection), showing verified lines when we have them and the global directory otherwise. UK-specific bodies and legislation move into a clearly labelled "United Kingdom" section.

## 9. Landing page
Remove the early-access block and its email capture from the landing page.

## 10. Therapist onboarding of an existing client
When a client who has been using Theralink alone connects a therapist, the therapist's client view immediately shows the existing history: recent check-ins, wellbeing trend, focus areas, patterns and any shared entries, subject to the client's per-entry sharing choices.

## 11. Month in review and sharing
A "Your month in review" progress report: headline stats, mood and wellbeing trend, streaks and standout patterns, rendered as a clean shareable graphic the user can download or share. No personal free text is included in the image.

## 12. Weekly feedback loop
A short weekly survey (2-3 questions) surfaced quietly: a slim inline strip at the end of the Progress page once per week, dismissible, never a modal or dashboard clutter. Responses persist to the existing weekly feedback table.

## Technical notes
- Theme default changes in `src/App.tsx` ThemeProvider; Settings control unchanged.
- Thera UI: `src/pages/SupportChat.tsx` plus its chat components, using semantic tokens only.
- History: `src/pages/History.tsx` with distinct check-in and journal card components.
- Moderator: `src/pages/Moderator.tsx` error handling plus RLS/grants review for `risk_flags`, `circles`, `moderation_logs`, `user_roles`.
- Profile: `src/pages/TherapistProfilePage.tsx` and the marketplace card.
- Static file serving for `public/.well-known/security.txt`.
- Policy copy: `SafeguardingPolicy.tsx`, `AITransparency.tsx`, `Trust.tsx`, `SecurityPrivacy.tsx`, reusing `CrisisSupport` and `src/config/countries.ts`.
- Month in review: client-side canvas render of the summary card; share via the Web Share API with download fallback.
