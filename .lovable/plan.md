# Trust Centre, outcome-led landing pages, invite fix and personalisation

Large scope, so this is sequenced in five phases. Each phase is independently shippable.

## Phase 1 — Fix the therapist invite flow (highest priority)

The onboarding "Invite my therapist" step calls the `send-client-therapist-invite` backend function directly with the standard client, and shows one generic "Couldn't send invitation" message for every failure. There are currently no execution logs for that function, so the real cause is not yet confirmed — the first step is diagnosis, not a guess.

1. Reproduce the call and capture the real status code and response body (a stale access token producing a 401 is one known pattern in this app; the email step returning 502 is another). Fix whatever the reproduction shows.
2. Route the call through the existing fresh-token invoke helper so an expired session refreshes and retries instead of failing.
3. Distinguish outcomes in the backend response: invalid email, invite saved but email failed, and genuine failure — and surface each as its own message in the UI instead of one generic error. If the invite record was created but the email failed, tell the user the therapist can still be added later rather than implying nothing happened.
4. Same treatment for the "I have an invite link" path: verify the code and the full-link paths both resolve, confirm the therapist–client relationship row is actually created, and confirm the invite is only marked used when that succeeds. Show explicit messages for invalid, expired, already-used and connection-failed.
5. Test both entry points end to end (short code and full link) and confirm the client appears in the therapist's client list and the therapist appears for the client.

## Phase 2 — Trust Centre

Rebuild `/trust` as a Trust Centre hub: the hero copy supplied, then four cards (Security & Privacy, Clinical Evidence, AI Transparency, GDPR & Compliance) linking to dedicated pages. New pages:

- **Security & Privacy** — how data is stored, your information, account security, AI and your data, compliance, contact. Two-factor authentication is described as "coming soon" unless it already exists in the app.
- **AI Transparency** — expand the existing thin page into: what AI does, what AI never does, human oversight, responsible-AI principles.
- **Clinical Evidence** — therapeutic approaches (CBT, ACT, DBT, mindfulness, behavioural activation, psychoeducation), validated assessments (PHQ-9, GAD-7, WHO-5), and a references section using genuine citations only (NICE guidelines, Kroenke, Spitzer, WHO, Beck, Hayes, Linehan).
- **Security FAQ** — the nine questions listed, in the existing accordion style.

Wording rules applied throughout: describe only what the platform actually does, no certification or formal-compliance claims, and a line stating these pages are maintained by Theralink and are not independent verification. Clinical responsibility stays with the therapist.

All pages reuse existing tokens, typography, spacing, card and accordion components — no new visual language.

## Phase 3 — Navigation and audience-specific trust

- Footer Legal column becomes: Trust Centre, Security & Privacy, Clinical Evidence, AI Transparency, Privacy Policy, GDPR Statement, Terms of Use, DPIA, Incident Response.
- Client landing page: a short, non-technical Privacy & Security section (Your privacy / How we protect your data / How AI supports you / Learn more).
- Therapist landing page: a Trust & Clinical Governance section linking to Security & Privacy, Clinical Evidence, AI Transparency, GDPR Statement, DPIA, Incident Response.

## Phase 4 — Outcome-led landing copy

Rewrite copy only; layout, components and visual identity stay as they are.

**Client page** — lead with "Theralink helps people improve, manage and track their mental wellbeing." Every section answers how life improves: feeling in control, understanding yourself over time, spotting patterns early, building lasting habits, everyday support, getting more from therapy if you have a therapist. Journaling, reflections and AI move to supporting detail and stop being headlines.

**Therapist page** — written for an experienced clinician. Lead with outcomes: better understanding between sessions, more informed conversations, continuity of care, stronger engagement, greater confidence in clinical decisions, no extra admin. Merge the overlapping continuing-care / between-sessions / connected-care sections into one. Shorten long paragraphs. Reduce "AI-powered" framing to AI supporting the therapist. Hero, product preview, "Why therapists choose Theralink" and the final call to action keep their structure with tightened wording.

## Phase 5 — Personalisation and flexibility

- **Adaptive dashboard** — track which tools each person actually uses and reorder the home surfaces so frequently used tools rise and consistently ignored ones fall away (they stay reachable from the tools hub, they just stop being pushed).
- **Saved work** — audit every place that writes tool entries so only genuine therapeutic-tool work is saved; anything else stops being recorded and existing non-tool rows are filtered out of the list.
- **Quick check-in** — add a no-typing check-in path to the check-in section: mood, energy, sleep, stress and what you're carrying selected by tapping, finishing in well under a minute, saved in the same shape as the full check-in so trends and therapist views stay consistent.
- **Inclusive design** — settings for tone (warm / neutral / direct), preferred name and age-appropriate wording, applied to greetings, prompts and Thera's replies.
- **Thera accuracy** — feed the shared intelligence profile (recent check-ins, active concerns, tone preference, therapist connection status) into Thera's context so replies reference what the person is actually going through instead of generic support.

## Technical notes

- New routes: `/trust` (rebuilt hub), `/trust/security-privacy`, `/trust/clinical-evidence`, `/trust/ai-transparency` (existing page expanded and re-pathed with a redirect from the old path), `/trust/faq`.
- Trust pages are static content components using existing UI primitives; no schema changes.
- Phase 5 needs small schema additions: per-user tool usage counters and tone/personalisation preferences on the profile, plus grants and row-level policies scoped to the owner.
- Landing copy lives in the editorial section components and the landing config; changes are confined to those files.
