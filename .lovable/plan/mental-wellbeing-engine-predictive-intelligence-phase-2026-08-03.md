# Mental Wellbeing Engine: Predictive Intelligence Phase

Unify every client surface around a single, learning profile so the app feels increasingly perceptive without changing the existing UI structure.

## Goals

1. **TRACK** – Surface one high-signal "We noticed..." insight on the home dashboard based on the latest 7-14 days of behavior.
2. **MANAGE** – Make Thera AI reference the user's intelligence profile and recent patterns conversationally.
3. **IMPROVE** – Add predictive guidance on the Progress/Growth page (risk-of-dip warnings and "what helped before").
4. **RECOMMEND** – Replace the static recommendation list with a ranked, evidence-based recommendation engine driven by the central profile.

## What we will build

### 1. Central insight signals in the edge function

Extend `supabase/functions/update-intelligence-profile/index.ts` to compute four new signal categories and write them to `user_intelligence_profile`:

- **Pattern signals** (declining mood/stress, sleep disruption, missing check-ins, avoidance of a focus area, etc.).
- **Behavioral clusters** (e.g., "rumination-heavy evenings", "social-withdrawal pattern", "high functioning anxiety") from tags + journal themes.
- **Resilience markers** (tool completions, help-seeking, ritual consistency, reflection frequency).
- **Predictive flags** (probability of a low-mood day / risk of a dip in the next 48 hours based on the last 3-5 days of trends).

Keep all detection deterministic and explainable. No invented diagnostic labels. Store each signal as a typed object with a human-readable `summary` and a `source` array (e.g., `["check_ins:stress_7d", "journal_tags:evening_rumination"]`).

Add a new `recent_insights` JSONB column to `user_intelligence_profile` via migration. Each entry contains:

- `id` (stable for the day)
- `type` ("pattern", "resilience", "risk", "recommendation")
- `summary` (plain English, max 120 chars)
- `detail` (optional, max 300 chars)
- `route` (where to act on it, e.g., `/check-in`, `/journal`, `/thera`, `/tools/sleep`)
- `dismissible` (boolean)
- `generated_at`
- `confidence` (0-1)

### 2. Dashboard "We noticed..." card

Create `src/components/dashboard/IntelligenceCard.tsx`.

- Place it directly below `RiskFlagWarning` and above `NextSessionPill` in `Dashboard.tsx` so it is the first contextual thing a user sees after greeting.
- Show the highest-confidence signal from `recent_insights`.
- If a signal is a risk, use a soft amber/destructive tint and a direct action button.
- If a signal is a resilience marker, use the warm green tint and a subtle reward statement.
- Add a "Not right now" dismiss that persists in `user_intelligence_profile.dismissed_insight_ids` (or local state for the session; decide based on data persistence discussion).
- Fall back to a generic "Keep logging — patterns emerge from small moments" if no signal is generated.

### 3. Conversational Thera AI

Modify `supabase/functions/support-chat/index.ts` to receive the `user_intelligence_profile` row (or a stripped profile context) and pass it into the system prompt.

- Add a context block: recent trends, dominant tags, focus areas, and any active risk/insight.
- Allow Thera to say things like "It looks like your stress tends to rise late on Sunday evenings — want to try the evening wind-down?" only when the confidence is high and the data supports it.
- Add a `thera_opener` source to `useSupportChat.ts` that can be triggered by the new intelligence card, so tapping the insight opens Thera with the insight as the opening prompt.

Guardrails: never mention diagnoses, always frame as observation + offer, and respect the existing tone preferences (`buildTonePrompt`).

### 4. Predictive Progress / Growth page

Enhance `src/pages/Growth.tsx` with two new sections:

- **Risk of a dip / What's helping** – Based on the `predictive_flags` from the intelligence profile, show a card: "Your patterns suggest you may need extra support in the next day or two. Here is what helped before." followed by a list of past tools that preceded improvement.
- **Then & now, contextualized** – Replace the simple numeric comparison with a short narrative: "Then you were managing panic at work; now you are using the grounding tool on tough mornings." Generate the narrative inside the edge function, store it in the profile, and render it in the progress page.

### 5. Adaptive recommendations

Replace the static `recommendations` prop in `GuidedTracksCard` and any recommendation grids with a new `useAdaptiveRecommendations` hook.

- The hook reads `user_intelligence_profile` and a list of available tools/tracks/skills.
- Rank recommendations by a weighted score:
  - Match to dominant tags and focus areas (highest weight)
  - Match to current trend (e.g., if stress is worsening, prioritize stress tools)
  - Historical completion rate (down-rank things the user repeatedly skips)
  - Time of day / day-of-week affinity
- Return up to 6 ranked items with a one-line reason for each: "Because sleep has been uneven lately" or "This helped after a difficult week before."

### 6. Trigger updates

Ensure every meaningful interaction re-triggers the intelligence rebuild:

- Check-in saved
- Reflection/journal entry saved
- Focus action completed
- Tool used
- Carrying update
- Therapist session note added
- Risk flag created/resolved

This is already partially wired via the `update-intelligence-profile` edge function; we will verify and add any missing triggers.

## Technical details

- **New edge function?** No new function; extend `update-intelligence-profile` and `support-chat`.
- **New migration?** One: add `recent_insights` JSONB to `user_intelligence_profile` with default `[]`. Also ensure `GRANT` on the table to `authenticated` and `service_role` if not already present (verified in current schema, but confirm on deploy).
- **New client hook?** `useUserIntelligence` already exists; extend it to include `recent_insights`. Add `useAdaptiveRecommendations`.
- **New UI component?** `IntelligenceCard.tsx` and `AdaptiveRecommendationGrid.tsx`.
- **AI usage?** No new AI calls. Deterministic logic in the edge function; the AI in `support-chat` merely consumes pre-computed profile context.

## Out of scope

- No new UI redesign or layout changes. Cards follow existing design tokens.
- No new tables beyond the single migration.
- No changes to the therapist portal or the invitation system.

## Success criteria

- After a user completes a check-in, a relevant "We noticed..." card appears within 30 seconds on the dashboard.
- Thera AI can reference the user's recent patterns without hallucinating.
- The Growth page shows a "What helped before" suggestion when a risk pattern is detected.
- Recommendations re-rank immediately after a user updates focus areas or completes a tool.
- All logic is deterministic; every insight can be traced back to a specific data source.
