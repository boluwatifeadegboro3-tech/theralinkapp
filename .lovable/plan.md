# Saved work deep links, invites, discoverability, and a context-aware Today's Focus

## 1. "Your saved work" points back to the exact exercise

- The list shows only therapeutic tool entries (no journal or assessment rows).
- Tapping an item opens that specific exercise, not the general tools list, so the person picks up where they stopped.
- Previews are readable: a short human summary of what they wrote. Raw IDs, `true`/`false`, and internal field names (the circled `a425d282-90f0-...` and `moment_reflection · same`) never appear. If an entry has nothing readable, the row shows just the exercise name and time.
- Exercise names are shown in plain English ("Micro-task goals", not "micro_goals").

## 2. Remove session requests from therapist settings

Session requests live only in the Requests inbox with its badge; the settings toggle goes away.

## 3. Account deletion: email + redirect

- A confirmation email is sent to the address on file before the account is removed.
- After deletion the person always lands on the sign-up page, with session and cached state cleared.

## 4. Therapist invite code and link connect immediately

- Accepting an invite link or entering an invite code attaches the client to that therapist right away, whether they were signed out (token consumed after signup) or already signed in.
- Email mismatch does not block a link-based invite.
- The client appears in the therapist's Clients list immediately and the invitation is marked Accepted.
- Clear message when a token is genuinely invalid or expired.

## 5. Invitations list folds

In the therapist Clients section, "Invitations (n)" is collapsed by default and expands to show the rows.

## 6. Discoverability toggle is authoritative

On means listed on Find a therapist immediately; off means not listed until switched back on. No hidden extra conditions (such as requiring a bio).

## 7. Today's Focus becomes context-aware

### Severity classification first

Every plan starts by classifying what the person is carrying plus anything they wrote:

- Level 1 general wellbeing (motivation, mild stress) - normal plan.
- Level 2 emotional difficulty (anxiety, low mood, burnout, relationships) - tailored coping and reflection.
- Level 3 high distress (panic, severe depression, trauma responses) - stabilisation first, reflection later.
- Level 4 high-risk disclosure (abuse, sexual assault, domestic violence, self-harm, suicide, violence, child abuse, immediate danger) - safety mode.

### Safety mode (Level 4)

No routine wellbeing exercises. The card acknowledges what was shared and offers a safety-shaped plan:

- Find a safe place if you are in danger now
- Identify one trusted person to contact today
- Record what happened, only if that feels safe
- View emergency and support resources for your location
- When you are ready, reflect on how you are feeling

Calm, warm, trauma-informed tone; crisis resources one tap away.

### Personalised title

The heading reflects the situation: "Finding steady ground" (anxiety), "Taking the pressure down" (stress), "Holding space for today" (grief), "Rest is productive too" (burnout), "Reconnecting with yourself" (loneliness), "You're safe here" (trauma), "Let's build on today" (a good day).

### Every action explains itself

Each recommendation carries a one-line reason written for that person's situation, e.g. "Cold water on your wrists - this may help calm your nervous system when you're feeling overwhelmed."

### Relevance

Recommendations match the stated concern. If nothing in the library fits, the plan is written for the concern rather than padded with unrelated actions.

## Technical notes

- `AllToolsHub` reads a `?section=&tool=` query param on mount and opens that tool directly; `ToolCard` clicks also push the params so back/forward work. A shared `toolRoutes.ts` maps `user_tool_entries.tool_type` values to `{ sectionId, toolId, label }`, with fallbacks to `/moments/*` and `/tools/*` pages for entries produced outside the hub.
- `useSavedWork` drops the journal and assessment queries, resolves each row through `toolRoutes`, and builds the preview from a whitelist of readable string fields (skipping UUIDs, booleans, numeric-only and key names), truncated to ~90 chars.
- `generate-focus-plan`: add a first-pass classification returning `{ severity, theme, title, intent }` from carrying tags, latest check-in and free text, with `src/lib/riskDetection.ts` keyword screening as a deterministic pre-filter so obvious disclosures never depend on model judgment. Severity 4 short-circuits the library scorer and returns the fixed safety plan (routes to `/get-help`). Levels 1-3 keep the scorer but bias slots by severity and attach an AI-written per-action reason with a static fallback map.
- Persist `severity`, `plan_title` and per-row `reason` on `focus_recommendations`; `YourPathTodayCard` renders the title, per-action reasons, and a safety layout at severity 4 (no completion pressure, crisis links pinned).
- Invites: ensure the `/invite/:token` accept path, the post-signup token consumption, and code entry all create the `therapist_clients` row with `status = 'active'` and set `client_invitations.status = 'accepted'`.
- Discoverability: filter the marketplace query only on the listing flag plus active account, and invalidate that query when the toggle changes.
- Deletion email sent from the delete-account functions via the existing Resend path before the auth user is removed.
