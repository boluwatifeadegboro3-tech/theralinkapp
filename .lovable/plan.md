

## Comprehensive Therapeutic Tools Expansion

### Audit: What exists vs what's missing

| Category | Exists | Missing |
|---|---|---|
| **1. Assessments** | PHQ-9, GAD-7, WHO-5, DASS-21, CORE-10, history | ORS, SRS |
| **2. Emotional regulation** | Breathing, grounding, body scan, TIPP, urge surfing | Safe place visualization, self-soothing kit |
| **3. Reflection** | Thought challenger, journaling, weekly reflection, trigger tracker | Pattern identification (mostly covered) |
| **4. Psychoeducation** | Nothing | Entire category needed |
| **5. Behaviour change** | Behavioral activation, exposure ladder | Habit tracker, micro-task goals |
| **6. Progress tracking** | Progress page, mood trends, therapist insight dashboard | Deterioration alerts |
| **7. Communication continuity** | Session prep, weekly reflection, check-ins | Crisis coping plan, relapse prevention plan |
| **8. Therapist efficiency** | AI session notes, client dashboard, tool engagement | Pattern detection alerts, deterioration alerts |

### What to build (10 new tools + 1 new hub section)

#### A. New Assessment Tools — ORS & SRS
Add to existing assessment infrastructure (`useClinicalAssessments` hook + Assessment page).

**ORS (Outcome Rating Scale)** — 4 visual analog scales (Individual, Interpersonal, Social, Overall) scored 0–10. Takes 1 minute. Designed for start of each session.

**SRS (Session Rating Scale)** — 4 visual analog scales (Relationship, Goals/Topics, Approach, Overall) scored 0–10. Takes 1 minute. Designed for end of each session.

Both store to `clinical_assessments` table with `assessment_type: 'ors'` / `'srs'`. Add to AllToolsHub assessments section.

**Files**: `src/hooks/useClinicalAssessments.ts` (add types + questions), `src/pages/Assessment.tsx` (add tiles), `src/components/tools/AllToolsHub.tsx` (add entries)

#### B. New Emotional Regulation Tools

**Safe Place Visualization** — Guided imagery exercise: user builds a mental safe place (describe what you see, hear, feel, smell), stored for quick future recall. Timed steps with gentle prompts.

**Self-Soothing Kit** — 5 senses-based coping menu: sight, sound, touch, taste, smell. User picks or adds their own items per sense. Saves personalized kit for quick access during distress.

**Files**: `src/components/tools/emotional-regulation/SafePlaceVisualization.tsx`, `src/components/tools/emotional-regulation/SelfSoothingKit.tsx`

#### C. Psychoeducation Library (NEW section in AllToolsHub)

New section: 📚 Psychoeducation — "Understanding what's happening in your mind and body"

5 visual explainer cards, each with:
- Illustrated diagram/infographic (using styled HTML/CSS, not images)
- Short explanation text
- "Key takeaway" summary
- Related tool link

Topics:
1. **The anxiety cycle** — Trigger → Thought → Physical response → Avoidance → Reinforcement. Links to Thought Challenger.
2. **Cognitive distortions** — 10 common distortions with examples (all-or-nothing, catastrophising, etc). Links to Thought Challenger.
3. **The stress response** — Fight/flight/freeze/fawn explained. Nervous system regulation. Links to TIPP skill.
4. **Attachment styles** — Secure, anxious, avoidant, disorganised with brief descriptions.
5. **The window of tolerance** — Hyperarousal / window / hypoarousal zones. Links to breathing/grounding.

**Files**: `src/components/tools/psychoeducation/` directory with `AnxietyCycleExplainer.tsx`, `CognitiveDistortionsGuide.tsx`, `StressResponseExplainer.tsx`, `AttachmentStylesGuide.tsx`, `WindowOfToleranceExplainer.tsx`, `index.ts`

#### D. Behaviour Change Tools

**Habit Tracker** — Daily habit checklist. User creates habits (e.g., "Take medication", "Walk 15 min", "Practice breathing"). Check off daily. Shows weekly completion grid. Stores to `user_tool_entries` with `tool_type: 'habit_tracker'`.

**Micro-Task Goals** — Set a SMART goal, break into 3–5 micro-tasks. Mark tasks complete. Shows progress bar. Stores to `user_tool_entries` with `tool_type: 'micro_goals'`.

**Files**: `src/components/tools/behaviour-change/HabitTracker.tsx`, `src/components/tools/behaviour-change/MicroTaskGoals.tsx`, `src/components/tools/behaviour-change/index.ts`

#### E. Safety Planning Tools

**Crisis Coping Plan** — Structured safety plan following Stanley-Brown model: warning signs, internal coping strategies, people/places for distraction, people to contact, professionals to contact, making the environment safe. Saved and accessible from emergency button.

**Relapse Prevention Plan** — Identify triggers, early warning signs, coping strategies, support contacts, and commitments. Saved for ongoing reference.

**Files**: `src/components/tools/safety/CrisisCopingPlan.tsx`, `src/components/tools/safety/RelapsePreventionPlan.tsx`, `src/components/tools/safety/index.ts`

#### F. Therapist Deterioration Alerts

Add to the existing therapist insight dashboard: when a client's mood drops ≥2 points over 7 days, or PHQ-9 score increases by ≥5, show an alert banner on the therapist's client detail view.

**Files**: `src/components/therapist/DeteriorationAlert.tsx`, integrate into existing therapist client view

### AllToolsHub restructure

Updated sections in order:
1. 🧠 Thinking (existing)
2. 💙 Emotions (existing + safe place + self-soothing)
3. 🔁 Patterns (existing)
4. 📚 Psychoeducation (NEW — 5 explainers)
5. 🎯 Behaviour change (NEW — habit tracker + micro-tasks)
6. 🛡️ Safety planning (NEW — crisis plan + relapse prevention)
7. 📋 Preparation (existing)
8. ⚡ Quick support (existing)
9. 🩺 Clinical assessments (existing + ORS + SRS)

### Database changes

**Migration**: Add `'ors'` and `'srs'` to the assessment type validation (if any exists as a check constraint), or simply use them as string values in `clinical_assessments.assessment_type` if it's a free text field.

No new tables needed — all new tools use `user_tool_entries` with different `tool_type` values, consistent with existing pattern.

### Implementation order

1. Psychoeducation library (biggest gap, no dependencies)
2. Behaviour change tools (habit tracker + micro-tasks)
3. Safety planning tools (crisis plan + relapse prevention)
4. Emotional regulation additions (safe place + self-soothing)
5. ORS + SRS assessments
6. Deterioration alerts
7. AllToolsHub restructure to include all new sections

### Files created/changed summary

| Action | File |
|---|---|
| Create | `src/components/tools/psychoeducation/AnxietyCycleExplainer.tsx` |
| Create | `src/components/tools/psychoeducation/CognitiveDistortionsGuide.tsx` |
| Create | `src/components/tools/psychoeducation/StressResponseExplainer.tsx` |
| Create | `src/components/tools/psychoeducation/AttachmentStylesGuide.tsx` |
| Create | `src/components/tools/psychoeducation/WindowOfToleranceExplainer.tsx` |
| Create | `src/components/tools/psychoeducation/index.ts` |
| Create | `src/components/tools/behaviour-change/HabitTracker.tsx` |
| Create | `src/components/tools/behaviour-change/MicroTaskGoals.tsx` |
| Create | `src/components/tools/behaviour-change/index.ts` |
| Create | `src/components/tools/safety/CrisisCopingPlan.tsx` |
| Create | `src/components/tools/safety/RelapsePreventionPlan.tsx` |
| Create | `src/components/tools/safety/index.ts` |
| Create | `src/components/tools/emotional-regulation/SafePlaceVisualization.tsx` |
| Create | `src/components/tools/emotional-regulation/SelfSoothingKit.tsx` |
| Create | `src/components/therapist/DeteriorationAlert.tsx` |
| Edit | `src/components/tools/emotional-regulation/index.ts` |
| Edit | `src/components/tools/index.ts` |
| Edit | `src/components/tools/AllToolsHub.tsx` |
| Edit | `src/hooks/useClinicalAssessments.ts` |
| Edit | `src/pages/Assessment.tsx` |

