# Theralink: Smart Check-in, Progress, Insights, Goals and Notifications

A large rebuild of the client side of Theralink around one loop:

```text
CHECK-IN -> RESULT -> ACTION -> FEEDBACK -> INSIGHTS -> PROGRESS -> GOAL -> GOAL REVIEW -> NEXT GOAL
```

Work ships in phases so each part is usable as it lands.

## Phase 1 — Onboarding, first-run and quick fixes

- **First journey card**: once completed or dismissed, it never returns (persisted dismissal, not local state). New content:
  1. Go through Today's Focus — steps to settle what you wrote in "What's on your mind"
  2. Do your first check-in
  3. Try one tool or track chosen from what they wrote at sign-up
  4. Long-term value message: "This is only your starting point… Just keep checking in."
- **Age range and region become required** at sign-up; the "Prefer not to say" options are removed from those two fields (Onboarding.tsx lines 610/626 area).
- **Remove the quick check-in step** from sign-up, and remove the suggestions card from the dashboard.
- **Sequenced first-run**: confetti plays first, settles, then the tour fades in (no overlap).
- **Landing pages** restyled to match the two reference screens (client and therapist hero), keeping the "choose the experience that's right for you" toggle. "Find professional support" is removed from the client dashboard.

## Phase 2 — Today's Focus intelligence

- Today's Focus becomes AI-driven against what the user actually wrote. "I'm bored" or "I can't sleep" produce matching steps, not generic ones.
- **Tag bug fixed**: the label under each action is derived from the concern that generated it. "PTSD for sexual assault" can never render as "for insomnia".
- **Multi-select handling**: when several things are selected in "What's on your mind", every one of them is addressed. The plan is no longer capped at 4 actions — it produces at least one action per selected concern, grouped and labelled by that concern.
- Trauma/safety content keeps priority ordering (safety steps first).

## Phase 3 — Smart check-in rebuild

Fixes the hang on the "A couple of quick ones" screen and rebuilds the flow:

Everyone:
1. Overall wellbeing (Really struggling → Really good)
2. Feelings — choose up to 3 from the 14 listed + "None of these feel right"
3. Energy / Stress / Sleep (stress is new)

Then Theralink branches on the answers — high stress, anxiety, low energy or poor sleep, loneliness, or overall very low — each with the specific follow-ups described (what's affecting you, duration, manageability, connection, reach-out support). Very low wellbeing slows down and uses an adaptive safety pathway rather than putting crisis questions in everyone's routine.

Then, for everyone: optional written/voice reflection ("Want to put anything into words?"), then "What would help you today?".

**Check-in result** — "Here's what we noticed": overall, mood, stress, energy, sleep, manageability; what stands out (compared to their own baseline); what's affecting them; what might help, with a direct action; and the "This is your starting point → View my wellbeing" footer.

**Action loop**: the offered action matches what they said would help; after it finishes, "How do you feel now?" (Better / A little better / Same / Worse) is recorded back into their wellbeing data. When nothing stands out, no action is pushed — "You're doing okay today. Keep checking in."

## Phase 4 — Progress

Eight tracked areas: Mood · Stress · Energy · Sleep · Manageability · Emotional wellbeing · Connection · Overall wellbeing.

- Overall wellbeing is a **direction** (Improving / Stable / Mixed / Needs attention / Still learning), never a score out of 100, grouped into Improving / Stable / Needs attention.
- Timeframes have distinct jobs: 7 days = what's happening now, 30 days = am I progressing (default), 90 days = is the change lasting, 6 months = what have I learned.
- Per-metric detail screens with trend chart, what changed, better/middle/difficult day counts, and "How we calculated this".
- Past-vs-present comparison is explicit everywhere (current period vs previous period).
- Missed days are "No check-in recorded", never zero. Low data shows "Based on 4 check-ins — may not yet show a reliable trend".
- Layout follows the supplied reference screens.

## Phase 5 — Insights

Separate from Progress: Progress answers "how am I changing", Insights answers "what patterns can I see".

- Personal baseline first, then meaningful change, then patterns (weekday stress, sleep↔mood, stress↔energy), then context (what's often present), then what helps (learned from action feedback).
- Confidence labels: Early pattern / Emerging pattern / Consistent pattern, always with "Based on N check-ins" and a "How we know" explanation.
- Data-volume gates: 1–2 check-ins → nothing personalised; 3–6 → simple descriptions; 7–13 → early patterns; 14+ → comparative insights.
- Insights expire or soften when a pattern stops holding; nothing is manufactured — "Nothing new to report" is a valid state.
- Careful language throughout ("tends to", "appears alongside"); no causal or diagnostic claims.

## Phase 6 — Wellbeing goal (Focus), actions and review

- Goal picker: recommended goals from recent check-ins plus a free choice from the eight areas; then desired outcome, editable goal statement, and timeframe (14 / 30 default / 90 / custom), with a recorded starting point.
- Active focus screen: day X of Y, progress vs starting point, today's support (only when relevant), what we're learning, days remaining.
- Actions appear at three moments: after a relevant check-in, at sensible points during the goal period, and when an insight identifies something specific. Every action asks "Did this help?" and that feedback feeds Insights.
- Goal review at the end of the timeframe: how you changed, what helped, what we learned, and Continue / New goal / Take a break.

## Phase 7 — Support section

Three levels: self-support routes mapped to the user's current state and goal; professional support (find a therapist); and a prominent urgent-support route triggered by signs of significant distress.

## Phase 8 — Push notifications

- Permission is requested after sign-up completion or a few check-ins — never on first visit.
- Settings → Notifications: master toggle, daily reminder time, weekly progress reminder, goal reminders.
- Preferences and browser push subscriptions stored in the backend; scheduled functions send at each user's local reminder time.
- Delivery is behind a small adapter so FCM can replace web push later without touching reminder logic.
- Graceful fallback and clear messaging when notifications are unsupported or blocked.

## Technical notes

- New tables: check-in extensions (stress, feelings array, manageability, duration/context answers, "what would help"), action feedback, wellbeing goals + goal milestones, insight records with confidence/evidence/expiry, notification preferences extensions and push subscription reuse. All with RLS scoped to the owner and explicit grants.
- Baseline, trend and pattern computation runs server-side (scheduled + on-demand) and is stored, so Progress and Insights read precomputed, traceable values rather than recalculating in the browser.
- Today's Focus and check-in result generation use the AI gateway with a deterministic fallback, and every generated line must be traceable to recorded user data.
- `CheckInFlow.tsx` (1,446 lines) is split into step components with a single state machine that drives the adaptive branching; the hang on the vitals step is fixed as part of that rewrite.
- Existing visual style, tokens and typography stay as they are.
