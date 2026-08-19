# Simpler TheraLink: first-run guidance, honest progress, varied focus

## 1. Client email notifications from therapists

Today only unread *messages* trigger an email, and only after an hour of being unread.

- Send a client email as soon as a therapist sends a message (short, no message body, "Open TheraLink" deep link into the chat).
- Send a client email when a therapist assigns homework/an assignment, linking straight to the assignment.
- Keep one email per event, respect the existing suppression/unsubscribe rules, and keep the existing hourly digest as a fallback only for still-unread items.

## 2. Connections screen (first image)

- Show the real therapist name instead of the generic "Therapist" for pending requests. The page already resolves names, so requests where the therapist profile fails to load need the lookup fixed rather than falling back to the word "Therapist".
- Tighten the top of the page: smaller header, tabs directly under it, no large empty band above the list.

## 3. "What's been on your mind" becomes required

- During signup this step can currently be skipped. Require at least one selection (own words allowed) before Continue.
- This is also the input that drives Today's Focus, so making it required removes the main cause of generic focus content.

## 4. Therapist "how I work between sessions" required

The client panel says "…has not yet set how they use TheraLink between sessions" because the therapist never set their between-session model and review cadence.

- Add these two fields as a required step in the therapist application/onboarding so the message never appears for a connected client.
- Existing therapists missing them get a persistent prompt in their console until set.

## 5. Today's Focus relevance and variety

- Someone who picked overthinking and anxiety should not get a stress-framed focus. Tighten how signup selections map to the focus theme and always name the user's own words back to them.
- Rotate content so the same action is not repeated: mix TheraLink actions (check-in, grounding, journal, evening ritual, Thera) with plain real-life actions (step outside, message one person, one small admin task, protect sleep tonight), and only repeat something when there is a clear reason to.

## 6. First-run guidance

New users land with no obvious next move.

- After signup, show a short "Start here" strip on Home with three concrete steps: do your first check-in, try one 2-minute reset, set a reminder.
- Each step marks itself done and the strip disappears once complete.

## 7. Mood, energy and sleep actually showing in Progress

Both check-in surfaces do save sleep and energy, but Progress renders every value as "/10" while sleep and energy are stored on a 1-5 scale, so the numbers read as wrong or blank.

- Use the correct scale and wording per metric.
- Show clearly when there is simply nothing logged yet, with a one-tap way to log it.

## 8. Simplify Progress

Cut it down to, in order:

1. Today: mood, sleep, energy, stress with a plain word for each.
2. One trend line for how the last week compares to the week before.
3. A consistency strip (days checked in).
4. One plain-English pattern sentence when there is enough data.

Everything else on the page (extra per-metric cards, duplicated questionnaire blocks) is removed or folded into a single "More detail" expander.

## Technical notes

- Emails: new triggers calling the existing `send-transactional-email` function with new templates; `send-unread-message-emails` becomes fallback-only.
- Required fields: validation in the signup step gate and in the therapist application schema, plus a console prompt for existing therapists.
- Focus: adjust theme detection and add a longer no-repeat window plus a real-life action pool in `generate-todays-focus`.
- Progress: per-metric scale metadata in `scoreMeta`, and component consolidation in the progress folder.
