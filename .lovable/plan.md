# Clearer “Right now” and therapist console

## “Right now” cards

- Give every card a stable size and text area so longer labels such as “I’m overthinking” wrap cleanly without touching or covering nearby cards.
- Keep the two-column mobile layout, but use consistent spacing, icon placement and label alignment across every item.
- Trace the tap path from the card through navigation and remove any interaction or loading state that makes a card require a second tap. Every enabled item will open on the first tap.
- Keep the adaptive ordering, but prevent cards from visibly rearranging after the screen has appeared.

## Private Workspace

- Remove the separate circled action box containing Message, Video call, Schedule session and Session prep.
- Turn the lower circled row into the single workspace navigation and action rail, in a fixed order: Session notes, Treatment goals, Messages, Schedule session, Session prep and Video call.
- Keep each option at a stable width so labels, loading, availability and selection changes do not move the controls.
- Make the rail horizontally scrollable on smaller screens and add a small fixed right arrow as a clear scroll cue. The arrow will disappear when there is nothing more to reveal.
- Keep selected-section styling clear. Schedule session opens its existing scheduler, Session prep opens the selected client’s prep, Video call opens the available room, and unavailable video remains clearly disabled with a short explanation.
- Preserve goals, milestones, notes and observations beneath this rail, with only the selected area shown.

## Therapist settings tour

- Move the existing therapist “Take the tour again” control into its own clearly labelled Product tour settings section instead of burying it inside Help and support.
- Keep the current therapist-specific walkthrough and one-tap launch behaviour.

## Cleaner Clients

- Remove duplicate presentations of the same at-risk client so each client appears once in the main workflow.
- Use one concise “Needs attention” area for genuine priority items, followed by the client list.
- Reduce competing badges and secondary details on each row; keep the client name, the most useful recent signal and one clear View action.
- Keep search easy to reach and simplify the filter row so it remains stable and readable on mobile.
- Keep invitations folded into one quiet section rather than competing with active clients.

## Cleaner Requests

- Remove the repeated Requests heading/card framing.
- Lead with items that need a response, separated clearly into connection requests and session requests.
- Keep Accept/Confirm as the primary action and place less common actions quietly beside or behind it.
- Keep completed, declined, cancelled and sent items folded into Past requests, with simpler filtering only after that section is opened.

## Cleaner Alerts

- Keep Alerts for information that does not require a decision; Requests remains the place for replies.
- Use compact chronological rows with a consistent unread marker, one-tap destination and stable action placement.
- Reduce repeated labels and visual containers while retaining Mark all read and Dismiss.

## Validation

- Check the client dashboard and all four therapist areas at the current phone size and at desktop width.
- Verify long “Right now” labels never overlap, every enabled card/action opens with one tap, the workspace rail does not jump, and its arrow accurately indicates more content.
- Verify the selected client is retained when opening messages, scheduling, prep or video, and that existing notes, goals, requests and alerts still work.

## Technical notes

- Update `MomentsGrid` with stable grid/card constraints and prevent post-render ordering changes from shifting the visible cards.
- Consolidate `TherapistWorkspace`’s quick-action block and sub-navigation into one fixed-order rail using the existing scheduler, prep, messaging and video handlers.
- Give the scroll cue real overflow-state awareness rather than using a permanent decorative fade.
- Restructure `ClientsTab`, `SessionRequestsCard` and `TherapistNotificationsView` without changing their stored data or notification rules.
- Give Product tour its own `SettingsSection` in therapist settings and avoid nesting a card inside that section.
