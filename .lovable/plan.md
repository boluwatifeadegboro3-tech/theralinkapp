# Clean-up, smoother screens, working notifications

## Remove things you don't want to see

- **"Set a longer-term goal"** button on Today's Focus — removed.
- **"A new version of Theralink is ready / Refresh"** banner — this comes from the app's own update check and currently pops up on any screen. It will be removed entirely; new versions apply quietly on the next load.
- **"How's Theralink fitting into your life?"** pop-up (5th image) — removed, along with the prompt that schedules it.
- **"Working with Dr Sam Tife" block and "View Therapist Dashboard" button** on the dashboard therapist card (3rd image) — removed. The card keeps the therapist's name, the Connected state and the way to message them. The same expectations text stays on the therapist's own profile page, where it belongs.
- **"Next step" footer** on the Toolkit page — removed.
- **"Your journey" section** on Progress — removed, so Progress ends with what helps and the month in review.

## Therapist profile opens folded

Opening the professional profile shows every section closed (Public identity, How I work, Fees & session details, Weekly availability, Fit & style), exactly like the second image. Today one section is forced open by default.

## Toolkit suggestions

- Tapping a suggestion opens that exercise or skill straight away instead of only ticking it and revealing it further down the page.
- Exercises open their own screen/dialog; skills open their practice screen.
- The written text and its suggestions still survive going back, and opened items stay ticked.

## Smooth opening, loading and going back

- Every screen fades in with the same calm transition, and loading states use a consistent quiet placeholder instead of blank flashes.
- Returning to the dashboard restores it in place rather than re-rendering from scratch — this is what causes the Today's Focus flicker, so the day's actions will be kept in cache and shown immediately while any refresh happens silently behind them.
- Back arrows and cancel buttons will be checked screen by screen so they always return to where you came from, never to a dead end.

## Emails for messages and requests

- A client gets an email when their therapist messages them; a therapist gets an email when a client messages them.
- A therapist gets an email when a connection request arrives and when a session request arrives.
- Each email says who it's from and links to the secure page — no message content, matching the existing privacy rules. Existing preference switches still turn them off.

## Notifications, especially for therapists

Every event a therapist should know about will create an in-app notification with the right link: new connection request, new session request, new message, client risk signal, session response. The bell count, the notifications list and the tab badges will all read from the same source so they can't disagree, and tapping one opens the exact place it refers to.

## Therapist private workspace

For the selected client, Message, Video call, Schedule session and Session prep will sit together as actions at the top of the workspace, with the existing goals, milestones, notes and observations beneath them.

## Technical notes

- Remove the `virtual:pwa-register` refresh toast in `src/main.tsx`; keep silent updates.
- `Week4ReflectionModal` unmounted from `Dashboard.tsx` and deleted.
- `MyTherapistCard` drops `WorkingWithTherapistPanel` and the dashboard link; panel stays on the profile/invite routes.
- `TherapistProfileView` accordion: drop `defaultValue="identity"`.
- `NeedFinder` `onOpen` routes to a real open action; `Toolkit` opens the tool dialog directly rather than scrolling `AllToolsHub`; remove `NextStepFooter`.
- Wrap route content in the existing `SoftTransition`; keep dashboard queries in React Query cache with `placeholderData`/`keepPreviousData` so Today's Focus doesn't blank; keep `useScrollRestoration` behaviour.
- Emails reuse `send-transactional-email` with the existing templates; add triggers on new `therapist_client_messages` rows and on connection/session request inserts, respecting notification preferences and idempotency keys.
- Notifications standardised through the existing `_create_notification` path and `useNotifications`.
- `Growth.tsx` section 04 removed.
