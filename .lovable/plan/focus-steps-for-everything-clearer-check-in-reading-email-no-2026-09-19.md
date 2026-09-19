# Focus steps for everything, clearer check-in reading, email notifications

## 1. Steps for every focus area

Today's Focus already tries to cover each thing you're carrying, but it stops at 6 concerns and 12 steps, so extra selections silently get nothing.

- Cover every focus area you select or write, up to 10.
- If you have more than 10, the card says plainly: "Steps are shown for 10 things at a time. Pick your 10 most pressing in View all." Nothing is silently dropped.
- Every area gets at least one step; a second only where it clearly needs one.
- If a selected area genuinely has no good step, it still appears with an honest line rather than being skipped.
- Steps stay grouped under the area they answer, with "View more steps" opening the full page.

## 2. The check-in reading (History detail)

Make it read like a written note, with the question leading.

- Question: larger, bolder, dark ink, on its own line.
- Answer underneath: quieter weight, indented, clearly the response.
- Remove the "Thera ·" prefix; drop the left rule in favour of clean spacing.
- Repeated identical questions in one check-in are shown once with the answers listed under it (the sample shows the same question twice).

## 3. "How it felt"

Currently a single grey run-on line ("tags · Mood 6/10 · Stress 4/10").

- Replace with a clear labelled block: mood and stress each on their own line with a plain-language word next to the number, and the feeling words as small chips.
- Same bolder heading treatment as the rest of the page.

## 4. History list tidy-up

- Remove the "Search what you've written" box.
- Group entries by day with a clear, correct date heading (Today, Yesterday, then full dates), newest first, time on each entry.
- Entries within a day sorted newest first; no duplicate or mis-dated headings.

## 5. Email notifications

Your sending domain is now verified, so email can actually deliver. Confirm and wire the full set:

Therapists get an email for:
- a new connection request
- a new session request (new or existing client)
- a new message from a connected client

Clients get an email for:
- a new message from their therapist
- a connection request approved or declined
- a session request accepted or declined

Work: check each trigger fires, each template is registered and deployed, and respect existing notification preferences. 17 earlier emails failed while the domain was unverified; those are not retried automatically and stay unsent.

## Technical notes

- `supabase/functions/generate-focus-plan/index.ts`: `MAX_CONCERNS` 6 → 10, `MAX_ACTIONS` 12 → 20, prompt updated for full coverage; redeploy.
- `src/components/dashboard/YourPathTodayCard.tsx`: over-limit notice.
- `src/pages/JournalEntryPage.tsx`: `CheckInReader` typography, question de-duplication, "How it felt" block.
- `src/pages/History.tsx`: remove search input and `query` state; day-bucket headings from `created_at`.
- Email: verify `notify-therapist-client-request`, `notify-therapist-session-request`, `notify-client-of-connection-response`, `notify-client-of-session-response`, `send-unread-message-emails` against the template registry; deploy any changed functions.

## Capacity

Lovable Cloud runs on managed Postgres. On the current instance size you can comfortably hold roughly 50,000–100,000 registered accounts, with around 200–500 people active at the same moment. Beyond that it's a matter of increasing the database size, not rebuilding anything.
