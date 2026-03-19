

## Full Assessment

I've now read every single tool file. Here's the complete picture:

**Existing 10 client tools — quality:**
- ThoughtChallenger: Excellent (6-step CBT, intensity delta)
- ExposureLadder: Good (hierarchy, attempt tracking)
- WorryTimeScheduler: Good (park + process later)
- BurnoutDiagnostic: Excellent (3-dimension, 9 questions, history)
- EnergyAudit: Good (drains/gains balance — but local state only, save is single-shot)
- BehavioralActivationLog: Good (pleasure/mastery ratings)
- RuminationTimer: Good (10-min containment, reflection save)
- WorryTree: Very good (decision tree, actionable vs let-go)
- BoundaryBuilder: Excellent (areas, scripts, usage tracking)
- CommunicationTemplates: Excellent (favourites, live editing, copy)
- InnerCriticTranslator: Very good (translation library)

**Gaps identified:**

1. **5 tracks have ZERO dedicated tools** — they reuse the same 2–3 generic tools: Emotional Regulation, Loneliness/Social, Focus/Discipline, Life Transitions, Addiction Recovery. Each should have at least 1 purpose-built tool.

2. **TrackToolsSection picker shows no descriptions** — users see just a name like "Rumination Timer" with no hint of what it does. One line under each button would massively reduce friction.

3. **EnergyAudit loses state on close** — it doesn't load previous entries from the DB on mount, so the tool always opens blank. History is write-only.

4. **Depression track has no second tool** — `BehavioralActivationLog` + `ThoughtChallenger` is ok but a dedicated `MoodActivityLog` or `PleasurePrediction` would strengthen it. Given it already has ThoughtChallenger as second, this is lower priority.

5. **Therapist side: tool usage completely invisible** — therapists have no visibility into which track tools clients have used. `TherapistInsightDashboard` shows only check-in mood/stress data.

6. **SessionNotesEditor has no structured template** — it's free-text. SOAP (Subjective/Objective/Assessment/Plan) is the clinical standard.

---

## Plan

### New client-side tools (5 new files)

**1. `src/components/tools/emotional-regulation/TIPPSkillTool.tsx`**
- TIPP is a DBT tier-1 physiological regulation skill: Temperature, Intense exercise, Paced breathing, Progressive muscle relaxation
- Flow: Pick one of the 4 TIPP techniques → guided step-by-step walkthrough with instructions + timer where applicable → rate distress before/after → save to `user_tool_entries`
- This is purpose-built for Emotional Regulation track

**2. `src/components/tools/social/SocialConfidenceTracker.tsx`**
- Tracks social "exposure challenges" the user sets for themselves (e.g. "Say hi to a stranger", "Ask a question in a meeting")
- Shows: challenge list, difficulty rating, outcome (did it / avoided), reflection note
- Saves to `user_tool_entries` with `tool_type: 'social_confidence'`
- Purpose-built for Loneliness & Social Confidence track

**3. `src/components/tools/focus/FocusBlockScheduler.tsx`**
- Pomodoro-style focus block planner: set task + duration (25/45/60 min) + distraction log
- During block: timer + a minimal distraction catch ("had a distraction? write it here, don't stop") → saves distractions to review after
- Post-block: rate focus quality 1–10, log what was completed
- Saves to `user_tool_entries` with `tool_type: 'focus_block'`

**4. `src/components/tools/transitions/ChangeReadinessWorksheet.tsx`**
- 3-section worksheet based on the Stages of Change (Prochaska) model:
  1. What is changing? (describe the transition)
  2. Where am I in readiness? (select: Pre-contemplation / Contemplation / Preparation / Action / Maintenance)
  3. What do I need at this stage? (guided prompts differ per stage — e.g., "What's one piece of information that would help you feel ready?")
- Saves completed worksheets to `user_tool_entries`
- Purpose-built for Life Transitions & Uncertainty track

**5. `src/components/tools/recovery/UrgeSurfingTimer.tsx`**
- Evidence-based urge surfing technique for addiction/craving management (Marlatt & Gordon)
- Flow: Name the urge → rate intensity (1–10) → start 15-min timer with guided mindfulness prompts that appear every 3 minutes ("Notice where you feel this in your body", "Observe the wave — it will peak and pass") → post-timer re-rate intensity → save to `user_tool_entries`
- Shows a wave animation with the timer to reinforce the "surfing" metaphor

### New folder index files
- `src/components/tools/emotional-regulation/index.ts`
- `src/components/tools/social/index.ts`
- `src/components/tools/focus/index.ts`
- `src/components/tools/transitions/index.ts`
- `src/components/tools/recovery/index.ts`

### Update existing files

**`src/components/tools/index.ts`**
- Export the 5 new tool categories

**`src/components/tracks/TrackToolsSection.tsx`**
- Add the 5 new tools to their respective track mappings
- Add a `description` field to the tool picker object
- Update the picker button to show tool name + 1-line description beneath it
- Fix Stress track to add a dedicated tool (it currently only reuses Thought Challenger and Worry Time, which is fine — but add a description)

### Therapist side: tool usage visibility

**`src/components/therapist/TherapistInsightDashboard.tsx`**
- Add a second section below the existing mood trend charts: "Tool Engagement"
- Query `user_tool_entries` for the selected client using the existing `therapist_can_view_client` security model: use the `get_client_checkins_for_therapist` pattern (needs a new DB function — see below)
- Display: a bar chart of tool types used (x = tool_type, y = count) for the past 30 days
- Display: a "Last used" list per tool with how many times used total

Since we already have RLS that prevents direct therapist access to `user_tool_entries`, we need a new DB function: `get_client_tool_usage_for_therapist(p_therapist_id, p_client_id)` — same pattern as `get_client_checkins_for_therapist`.

**Database migration needed:**
```sql
CREATE OR REPLACE FUNCTION public.get_client_tool_usage_for_therapist(
  p_therapist_id uuid,
  p_client_id uuid
)
RETURNS TABLE(tool_type text, usage_count bigint, last_used timestamp with time zone)
...
```

### Therapist side: SOAP note template

**`src/components/therapist/SessionNotesEditor.tsx`**
- Add a toggle at the top: "Free text" | "SOAP format"
- In SOAP mode, replace the single `noteContent` textarea with 4 labelled sections:
  - **S** Subjective — "What the client reported"
  - **O** Objective — "Your clinical observations"
  - **A** Assessment — "Your clinical formulation / diagnosis impressions"
  - **P** Plan — "Next steps, interventions, homework assigned"
- On save, the four sections are combined into `content` as a structured string (prefixed with S:/O:/A:/P: headers) so existing history display still works
- The mode preference is stored in component state only (not persisted, default is free text for existing therapists)

---

## Summary of changes

| File | Type | Description |
|---|---|---|
| `src/components/tools/emotional-regulation/TIPPSkillTool.tsx` | New | TIPP physiological regulation (DBT) |
| `src/components/tools/emotional-regulation/index.ts` | New | Export |
| `src/components/tools/social/SocialConfidenceTracker.tsx` | New | Social exposure challenge tracker |
| `src/components/tools/social/index.ts` | New | Export |
| `src/components/tools/focus/FocusBlockScheduler.tsx` | New | Pomodoro-style focus block with distraction log |
| `src/components/tools/focus/index.ts` | New | Export |
| `src/components/tools/transitions/ChangeReadinessWorksheet.tsx` | New | Stages-of-change worksheet |
| `src/components/tools/transitions/index.ts` | New | Export |
| `src/components/tools/recovery/UrgeSurfingTimer.tsx` | New | 15-min craving urge surfing with guided prompts |
| `src/components/tools/recovery/index.ts` | New | Export |
| `src/components/tools/index.ts` | Edit | Re-export all 5 new categories |
| `src/components/tracks/TrackToolsSection.tsx` | Edit | Wire new tools, add descriptions to picker |
| `src/components/therapist/TherapistInsightDashboard.tsx` | Edit | Add tool usage section + bar chart |
| `src/components/therapist/SessionNotesEditor.tsx` | Edit | Add SOAP template mode toggle |
| DB migration | New | `get_client_tool_usage_for_therapist` RPC function |

