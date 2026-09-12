# Remaining items from your list

Most of the list is already built and checked (therapist profile showing years of practice instead of verification/credentials, working Features and FAQ links, responsible-disclosure and vulnerability links, early access removed, chat routing and My Therapists, editable therapist titles, unified history with Check in / Journal / Reflection / Evening ritual tabs, saved-to-history confirmations, evening ritual saving, quick check-in keeping its place, adaptive AI check-in question, saved work hiding completed items, first journey with the four steps, one pop-up at a time, time-aware focus actions, progress themes).

These four are still open.

## 1. Crisis resources on the Safeguarding Policy

The policy still names UK bodies and UK legislation in the main text, while the homepage promises resources for the reader's country.

- Add the same manual country selector used on the crisis support page to the Safeguarding Policy (no location is collected).
- Show the numbers for the selected country only.
- Move UK professional bodies (BACP, UKCP, BPS) and UK safeguarding legislation into a clearly labelled "United Kingdom" section, with a general statement for everyone else.

## 2. Therapist alerting wording

Alerting does exist: a risk flag appears in the therapist console and, where the therapist has email alerts on, by email. Both pages will say the same thing:

- What triggers a flag (crisis language or risk indicators detected in a check-in or a message).
- Timing: flags appear when the therapist next opens the console; email is sent shortly after, not instantly.
- Limits: no one is watching in real time, no monitoring outside sessions, and it is never a substitute for emergency services.

Remove the "alerting is switched off until a protocol is approved" line from the AI Transparency page.

## 3. Remove "How do you feel now?"

Delete that step from the end of the check-in so the check-in finishes at the summary. Anything that depended on that answer falls back to the mood already recorded.

## 4. Decision needed: what a new therapist sees

Today, when a client accepts a therapist, all of that client's past check-ins become visible to the therapist. That gives useful context straight away but conflicts with the promise that each entry is shared on purpose.

Options:
- Keep it as is (therapist sees full history on connection).
- Share only trends and themes on connection, and let the client share individual entries themselves.

Tell me which you prefer and I will set it that way.

## Still not testable alone

A full live run — a real client sending a request, a real therapist accepting, and messages going both ways — needs a second signed-in account. Everything on both sides has been checked separately.

## Technical notes

- `src/pages/SafeguardingPolicy.tsx` reuses the country picker and `src/config/crisisResources.ts`; the PDF export text in the same file needs the same restructure.
- `src/pages/AITransparency.tsx` line ~49 and the safeguarding alert section get matching copy.
- `src/pages/CheckInFlow.tsx` line ~2330 holds the "How do you feel now?" step and its state.
- The sharing behaviour lives in the `share_history_on_connection` database trigger.
