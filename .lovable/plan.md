# Progress rebuild, smarter check-ins, and profile/application completeness

A large batch of work. Grouped into six workstreams, delivered in order.

## 1. Rebuild the Progress page

Model it on the reference layout, keeping only what earns its place.

Structure, top to bottom:
- Header: "Progress" + "Last check-in today at 9:14am".
- Range selector: Week / Month / Year (drives every card below).
- **Today's check-in** — four large stats: Mood, Sleep, Energy, Stress. Each shows a plain-language value ("Good", "7.5 hrs", "6/10", "Low").
- **Trend cards** per tracked measure (mood, stress, sleep, energy, plus any completed clinical assessment such as PHQ-9/GAD-7): current value, banded background (minimal/mild/moderate/severe), change vs previous period, and an explicit direction label.
- **Weekly goal** progress bar (existing goal data).
- **Check-ins this month** heat grid: darker = better mood, outline = no check-in, with "19 of 21 days".
- **Pattern noticed** card: one concrete, data-derived observation (e.g. weekday dips), only shown when the data actually supports it.
- Keep: guided-track progress, saved work links. Remove decorative/duplicated cards that do not answer "am I getting better?" (wheel duplicates, redundant stat strips, share cards that repeat data).

Score legibility (applies everywhere a number appears — Progress, check-in history, mood/stress scores, assessments):
- Every score shows a direction hint next to it, e.g. "Higher = more stress" / "Higher = better mood", plus the band name.
- Improvement/decline chips read in plain English ("4 lower than last month — improving").

Sleep and energy tracking:
- The check-in already stores sleep quality and energy; surface both as first-class inputs in the quick check-in and as tracked trends on Progress. Sleep captured as hours plus quality.

## 2. Check-in intelligence

- Remove the character limit on "add your own" in the quick check-in (keep a sane 60-char guard for layout, no hard 24 cap).
- "Which words feel true right now" allows any number of selections.
- "What we heard" is rewritten: it must synthesise (name the pattern, the likely driver, and what it means) rather than echo the user's sentence back.
- Every suggested step must map to the tool its own title names. Fix the routing table so "Name your loop" opens the loop tool, not breathing. Add a test asserting each step id maps to a route that exists.
- Cancelling or backing out of a step always returns to the recommended-steps screen, never the start of the check-in.
- Every check-in plan is persisted to **Saved work** at creation, so it is recoverable without the floating "back to plan" chip.
- All suggestions are derived from what the user actually said/selected.

## 3. Today's Focus — genuinely different each day

- Reset at local 00:00 (new focus_date row per calendar day, no carry-over).
- Track recently used focus themes/actions per user and exclude the last ~10 from the next generation, so days are distinct rather than reworded.
- Keep time-of-day appropriateness.

## 4. Founder view

- Remove the Live activity section.
- "Signed up from" always resolves to a named source; never render "Other" or "Unknown" — fall back to the recorded referrer/campaign, and make attribution capture mandatory at signup.
- Remove "AF"/"Unknown" artefacts from insights copy: sanitise generated text and require the underlying fields rather than printing placeholders.

## 5. Therapist application, profile, and Find a Therapist

Make these required to submit an application (with inline validation):
Full name, primary modality, accreditation body, registration number, profile photo, public display name, professional title/modality, short bio, location, session format, languages spoken, specialties/focus areas, session fee, currently accepting new clients, typical session length.

- Admins see **everything** a therapist submitted, in the admin review screen.
- Admins receive an email alert on every new application.
- Public therapist profile shows, in order: photo, name, professional title, location, languages, accepting new clients, About, Areas I can help with, How I work, Credentials, Fee, Availability, Inclusivity & specialisms, Client reviews, Request a connection.
- The "Review request" button in the therapist connection-request email must land on the requests view (currently opens a loading screen) — fix the target link and the route's auth handling.

## 6. Email, navigation, and fixes

- Welcome email is role-specific: send only after the person has chosen Client or Therapist, with distinct, well-structured content for each.
- Therapeutic tools screen: one back button only, going to the previous screen (remove the duplicate inner "All exercises" back control).
- Dismissed dashboard suggestions stay dismissed across refresh and navigation (durable, not session-only).
- "Disconnect from therapist" works reliably from the client side.

## Technical notes

- Progress data comes from a single extended hook over `check_ins` (`mood_int`, `stress_int`, `sleep_quality_int`, `energy_level_int`), `clinical_assessments`, goals, and track progress, with week/month/year windows and previous-period comparison.
- Score direction metadata is defined once (per-metric: label, direction, bands) and consumed by every score display so the wording is consistent.
- Today's Focus dedupe uses a recent-history list stored on the daily focus record/intelligence profile and passed into generation.
- Required application fields enforced both in the form and by a database-level validation trigger on submission.
- Saved-work persistence for check-in plans writes the plan at generation time and marks steps complete as they are done.

## Verification

- Progress rendered against real check-in data for week/month/year.
- Each recommended-step route opened and confirmed to load the named tool.
- Application submission blocked when a required field is empty; admin review shows all fields.
- Welcome emails previewed for both roles; connection-request link opened end to end.
