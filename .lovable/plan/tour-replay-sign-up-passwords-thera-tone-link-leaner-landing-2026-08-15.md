# Tour replay, sign-up passwords, Thera tone link, leaner landing hero

## 1. "Take the tour again" actually starts the tour

The replay button fires a browser event, but the tour component only exists on the client dashboard and the therapist console — never on the settings screens where the button lives, so nothing listens and nothing happens.

Fix: the replay button will send the person to their home screen (dashboard for clients, console for therapists) with a tour flag, and the tour opens there on arrival. The one-time auto-start behaviour stays exactly as it is.

## 2. Let people choose any password at sign-up

Sign-up currently rejects passwords found in public breach lists ("Password is known to be weak..."). That check will be turned off in the auth settings, so any password the person types is accepted. The existing minimum length (6 characters) stays.

## 3. Make Thera's tone changeable from inside Thera

- In the Thera chat screen, add one quiet line near the top/intro: a note that you can change how Thera speaks to you, with a direct link into that settings section.
- The link deep-links to the "How Thera speaks to you" section in settings and scrolls straight to it.
- Fix the mangled heading: the section currently reads "n to you" in settings, the profile page and one tour step. It should read "How Thera speaks to you" everywhere.

## 4. Client landing hero — less copy

Keep layout, type, colours, spacing, nav, the therapist/wellbeing selector, buttons and links unchanged. Only the hero text changes.

- Headline unchanged: "A quieter place for the days *between*." (italic kept)
- Replace the two paragraphs with one:
  "Whether you're feeling overwhelmed or simply looking after yourself, Theralink gives you a private space to check in, reflect, and understand yourself better."
- Delete the "For the days that feel heavy..." paragraph with no replacement.
- CTA, "Find a therapist on Theralink", "Already have an account? Sign in", "Theralink is private to you." and "It's free · No credit card · Available worldwide" all stay.

## 5. Therapist landing hero — remove the circled paragraph

Delete the paragraph beginning "Whether you're supporting existing clients or welcoming new ones..." with no replacement. Headline, subline and CTA unchanged.

## 6. More breathing room on both landing pages

With the extra paragraphs gone, tune the hero's vertical rhythm (spacing between headline, single paragraph and CTA) and section padding so both pages feel spacious rather than leaving a gap where text used to be. No new sections, no new copy.

## Technical notes

- `src/components/onboarding/AppTour.tsx`: read a `?tour=1` URL flag on mount to open the tour; `TourReplayCard.tsx` navigates to `/dashboard?tour=1` or `/therapist?tour=1` by role instead of dispatching a window event.
- Auth: `supabase--configure_auth` with `password_hibp_enabled: false`.
- `src/components/support/SupportChatContainer.tsx`: inline link to `/profile#tone` (client) with `scrollMarginTop` anchor already used for `#notifications`; add matching `id="tone"` wrapper around `ToneSettings`.
- Hero copy: `src/components/landing/editorial/EditorialHero.tsx` lines 98-116 (subline + body paragraph blocks).
- Restore "How Thera speaks to you" strings in `ToneSettings.tsx`, `Profile.tsx`, `AppTour.tsx`.
