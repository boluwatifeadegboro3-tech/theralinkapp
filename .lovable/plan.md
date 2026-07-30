# Fixes: invites, discoverability, deletion email, and a context-aware Today's Focus

## 1. Session requests out of settings

Remove the "Session requests" notification toggle from therapist settings. Session requests now live only in the Requests inbox (with its badge), so a settings switch for them is a leftover.

## 2. Account deletion: email + redirect

- When an account is deleted, send a confirmation email to the address on file ("Your Theralink account has been deleted"), sent before the auth user is removed.
- After deletion, always land on the sign-up page — for both client and therapist deletion paths — with session and cached state cleared so no blank frame or stale dashboard appears.

## 3. Therapist invite code and link must connect immediately

Today an invited client can finish signup without being attached to the therapist. Fix end to end:

- Accepting an invite link, or entering an invite code, connects the client to that therapist right away — no extra approval step.
- The connection is created whether the user was signed out (token stored, consumed after signup) or already signed in.
- Email mismatch no longer blocks a link-based invite; the link itself is the proof.
- Immediately after connecting, the client appears in the therapist's Clients list, and the invitation is marked Accepted.
- Clear feedback if a token is genuinely invalid or expired, with a way to ask for a new link.

## 4. Fold the invitations list

In the therapist Clients section, the "Invitations (n)" block becomes a collapsed section by default, showing just the count; expanding reveals the invitation rows. Accepted and cancelled invites stay inside it rather than filling the page.

## 5. Discoverability toggle must be authoritative

"List me on Theralink's Find a therapist page" is the single switch that decides listing:

- On -> the therapist always appears in Find a therapist, immediately.
- Off -> they never appear until switched back on.
- Remove any additional hidden conditions (such as requiring a bio) from the listing query, and surface the current state honestly in the toggle's status pill.

## 6. Today's Focus becomes context-aware

### Severity classification first

Every plan generation starts by classifying what the user is carrying and anything they wrote:

- Level 1 — general wellbeing (motivation, mild stress): normal plan.
- Level 2 — emotional difficulty (anxiety, low mood, burnout, relationships): tailored coping and reflection.
- Level 3 — high distress (panic, severe depression, trauma responses): stabilisation first, reflection later.
- Level 4 — high-risk disclosure (abuse, sexual assault, domestic violence, self-harm, suicide, violence, child abuse, immediate danger): safety mode.

### Safety mode (Level 4)

No routine wellbeing exercises. Instead the card acknowledges what was shared and offers a safety-shaped plan, e.g.:

- Get to a safe place if you are in danger now
- Identify one trusted person to contact today
- Record what happened, only if that feels safe
- View emergency and support resources for your location
- When you are ready, reflect on how you are feeling

Tone is calm, warm, and trauma-informed. Crisis resources are one tap away.

### Personalised title

The heading reflects the situation instead of a fixed phrase: "Finding steady ground" (anxiety), "Taking the pressure down" (stress), "Holding space for today" (grief), "Rest is productive too" (burnout), "Reconnecting with yourself" (loneliness), "You're safe here" (trauma), "Let's build on today" (a good day).

### Every action explains itself

Each recommendation carries a one-line "why", written for the person's situation:

- Cold water on your wrists — This may help calm your nervous system when you're feeling overwhelmed.
- Challenge the anxious thought — This helps separate anxious predictions from evidence.

### Relevance

Recommendations are drawn to match the stated concern, not generic rotation. If nothing in the library fits the concern well, the plan is written for the concern rather than padded with unrelated actions.

## Technical notes

- `supabase/functions/generate-focus-plan/index.ts`: add a first-pass AI classification returning `{ severity: 1..4, theme, title, intent }` from carrying tags, latest check-in, and free text. Level 4 short-circuits the library scorer and returns a fixed, safety-shaped plan set (with routes to `/get-help` and emergency resources) plus a `severity` field persisted on `focus_recommendations`. Levels 1-3 keep the scorer but bias slots by severity (L3 = stabilisation categories in `right_now` and `later_today`) and replace `reasonFor` with an AI-written per-action rationale, falling back to a static map on failure.
- Store `severity`, `plan_title`, and per-row `reason` so the card renders without a second call; `YourPathTodayCard` reads `plan_title` for the heading, renders each action's reason under its title, and switches to a safety layout when `severity = 4` (no skip/complete pressure, crisis links pinned).
- Risk detection reuses `src/lib/riskDetection.ts` keyword screening as a deterministic pre-filter before the model, so an obvious disclosure never depends on model judgment.
- Invite fix: audit `attach_pending_invite_after_signup` and the `/invite/:token` accept path so both create the `therapist_clients` row with `status = 'active'` and set `client_invitations.status = 'accepted'` in one transaction; add the same path for code entry.
- Discoverability: adjust `get_discoverable_therapists` to filter only on the listing flag (plus account active), and have the settings toggle invalidate the marketplace query.
- Deletion email: send from `self-delete-account` and `delete-user-account` via the existing Resend transactional path before the auth user is removed.

## 7. Assessments won't submit

Confirmed cause: the database only accepts three assessment types (`phq9`, `gad7`, `who5`), so finishing ORS, SRS, DASS-21 or CORE-10 fails on save. Fix:

- Widen the allowed assessment types to every test the app offers, and widen the allowed severity labels to match what each test produces.
- Show the real error in the questionnaire instead of it failing silently, so a save problem is never invisible again.
- After a successful submit the result screen appears and the score joins history straight away.

## 8. Saved work reachable from the dashboard

Anything a person writes and may want to return to (therapeutic tool entries, journal, reflections, assessments) gets a clear home:

- A "Your saved work" section on the client dashboard listing the most recent saved entries with what they were and when, each opening straight back into that tool.
- A "See all" link to the full list.

## 9. Every therapeutic tool ends with a next step

No tool should end at a blank text box. After saving any tool entry, Theralink responds with:

- A short reflection on what the person wrote, in plain warm English.
- One concrete next step tied to that entry (a specific exercise, a follow-up prompt, or a check back tomorrow), with a button that does it.
- The same safety rules as Today's Focus: if the entry contains a high-risk disclosure, the tool switches to the safety response instead of a routine suggestion.

## Technical notes (added)

- Migration: recreate the `assessment_type` and `severity` check constraints on `clinical_assessments` to cover `dass21`, `core10`, `ors`, `srs` and every severity label those scales return.
- New edge function `tool-entry-next-step`: takes the saved `user_tool_entries` row, runs the same risk pre-filter plus model call as the focus plan, and returns `{ reflection, next_step: { label, route }, severity }`. A shared `ToolNextStep` component renders it under every tool's save confirmation.
- Dashboard "Your saved work" reads recent `user_tool_entries`, journal entries and assessments through a small `useSavedWork` hook that merges and orders them.
