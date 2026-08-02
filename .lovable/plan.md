# Saved work, trends, multi-concern focus plans, invites and therapist nudges

A large batch of fixes and upgrades, grouped so the broken things land first.

## 1. Bugs to fix first

**Saved work**
- Completed items disappear: mark a tool entry as done (a `completed_at` / status field on the tool entry) and filter completed items out of the home card.
- Add a per-item remove control (swipe/× button) that hides the item from Saved work without deleting the underlying entry history.

**Your trends is empty**
- Diagnosis not yet confirmed. First step is to query real check-in, reflection and tool rows for an affected account and reproduce the Progress page in the browser to see whether the section renders zero cards or renders and gets hidden.
- Then fix the actual cause, and add a proper empty state ("Trends start showing after about two weeks of check-ins") so the section never renders blank.

**Therapist invite connection**
- After a client signs up with an invite code: show "Welcome to Theralink" first, then the "You're now connected to your therapist" confirmation.
- The connection itself is reported as not being created — verify what the accept path writes, then make sure a row lands in the therapist's client list and the client's connected-therapist view resolves. Add a visible failure message instead of a silent success.

**Removed therapists**
- When a therapist connection is ended, that therapist must drop out of the client's view immediately, and any therapist who is not discoverable must not appear in Find a therapist.

**Loading and self-reload**
- Remove the glitch on the Theralink loader (single fade, no re-mount flicker).
- Stop the app reloading itself during a long session: only apply a new deployed version on next navigation or with a small "New version available — refresh" prompt, never mid-use.

## 2. Today's Focus: multi-concern pipeline

Replace "find one category → four actions" with:

```text
Input -> extract every distinct concern -> rank by urgency + emotional intensity -> blended plan
```

- The model returns a list of concerns (e.g. work anxiety, exhaustion, relationship stress), ranked, with none collapsed into a single category.
- The card opens with an acknowledgement: "You're carrying several heavy things at once: work anxiety, exhaustion, relationship stress. You don't have to solve them all today."
- Each of the four slots (right now / later today / this afternoon / tonight) is tagged with the concern it addresses, and every major concern must be addressed at least once.
- Prompt gains an explicit rule forbidding dropping concerns.
- Safety: any high-risk concern still takes over the whole card as it does today.

## 3. Therapist nudges

- Therapist can send a short between-session nudge to a client ("I saw this, we'll talk about it Tuesday").
- Auto-suggested when a client logs a high-intensity signal (e.g. anxiety 9/10) — the therapist confirms before it sends; nothing goes out automatically without them.
- Client sees it as a calm inline card on Home, not a clinical alert.

## 4. Admin review detail

Expand the therapist approval view so an admin sees the full application before deciding: registration body and number, qualifications, modalities, fees, availability, bio, uploaded credential documents, and what changed since last approval.

## 5. Engagement and trust

- Keep the daily check-in under two minutes (audit the current flow and trim any step that isn't essential).
- Rewards stay intrinsic: progress visuals and unlocked psychoeducation, never points for distress.
- Contextual reminders: let users tie reminders to routines ("after I wake up", "before I leave work") instead of a fixed 9am ping.
- Adaptive home: features the user ignores sink, features they use rise.
- Privacy: a clear per-entry "Share with my therapist" toggle plus a short plain-English page stating exactly what the therapist can and cannot see.

## Technical notes

- Focus pipeline changes live in the `generate-focus-plan` edge function (concern extraction + ranking + slot mapping) and in the Today's Focus card, which gains an acknowledgement block and per-slot concern tags. Recommendation rows get a concern label column.
- Saved work changes touch the tool-entry table (completion/dismissal flag), the saved-work hook, and the home card.
- Trends work starts with a database read and a browser reproduction before any code change.
- Nudges need a small messages table scoped by RLS to the therapist-client pair, plus a client-side inline card.

## Capacity

Theralink runs on managed Postgres plus serverless functions, so there is no fixed user ceiling. Comfortably tens of thousands of users on the current setup; the first limits you would hit are database compute during check-in peaks and edge-function concurrency for AI calls, both of which scale up without a rewrite. A query-performance pass on the heaviest dashboard reads is the sensible next step before a large launch.
