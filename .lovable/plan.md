
## Clinical Assessments, Tools Expansion & Colour Refresh

### What exists already
- PHQ-9, GAD-7, WHO-5 are fully implemented (questions, scoring, severity, history, trend chart)
- `AssessmentType = 'phq9' | 'gad7' | 'who5'` in `useClinicalAssessments.ts`
- Assessment page at `/assessment/:type`, stores results in `clinical_assessments` table
- `AllToolsHub` has: Thought Challenger, Exposure Ladder, Worry Tree, TIPP, Urge Surfing, Behavioural Activation Log, Rumination Timer, Energy Audit, Boundary Builder, Focus Block, Burnout Diagnostic, Change Readiness, Communication Templates, Social Confidence Tracker
- **What's missing**: DASS-21, CORE-10 assessments; Trigger Tracker, Session Preparation tool, Weekly Reflection tool; Thought Record (a more detailed CBT tool); Grounding/Breathing tools currently redirect externally
- Colour: `--primary: 150 25% 35%` (sage) — user wants "clean shade of green and white"

---

### The 5 areas of change

---

### 1. Colour refresh — cleaner green & white

**File:** `src/index.css`

Current primary is `150 25% 35%` — a muted, greyish sage. The user wants a clean, vibrant green palette that is still clinical (not garish).

Replace the light-mode tokens with a fresher green-and-white system:

```css
/* Light mode */
--background: 0 0% 100%;          /* Pure white */
--card: 0 0% 100%;                 /* White cards */
--primary: 152 45% 38%;            /* Clean forest green — legible, clinical */
--primary-foreground: 0 0% 100%;
--secondary: 152 25% 92%;          /* Very light green tint */
--muted: 152 10% 94%;              /* Near-white green-tinted muted */
--accent: 152 20% 95%;             /* Light green accent */
--border: 152 15% 88%;             /* Soft green-grey border */
--input: 152 15% 88%;
--ring: 152 45% 38%;
```

Dark mode stays largely the same, just warmed up to match.

This gives: **white backgrounds**, **clean green headers/borders/icons**, clinical and modern.

---

### 2. Add DASS-21 assessment

**Files:**
- `src/hooks/useClinicalAssessments.ts` — add type, questions, scoring, severity
- `src/pages/Assessment.tsx` — add tile to the assessment list
- `src/components/assessments/AssessmentCard.tsx` — add DASS-21 row (or keep as 3 core + "View all")

**DASS-21 details:**
- 21 questions, 7 per subscale (Depression, Anxiety, Stress)
- Each scored 0–3, subscale max = 21, multiplied × 2 for the 42-item norm
- Response options: same 0–3 frequency scale as PHQ-9/GAD-7
- 3 scores produced, not one — requires a special multi-score result display

The data model is: `responses: number[21]`, `total_score: number` (sum), but also store subscores. Since the `clinical_assessments` table stores `responses` as JSONB we can derive subscores on the fly from responses without schema change.

**Severity thresholds (DASS-21 × 2 norm):**
- Depression: ≤9 Normal, 10-13 Mild, 14-20 Moderate, 21-27 Severe, ≥28 Extremely Severe
- Anxiety: ≤7 Normal, 8-9 Mild, 10-14 Moderate, 15-19 Severe, ≥20 Extremely Severe  
- Stress: ≤14 Normal, 15-18 Mild, 19-25 Moderate, 26-33 Severe, ≥34 Extremely Severe

**New `AssessmentType`**: add `'dass21'`

---

### 3. Add CORE-10 assessment

**Files:** same as DASS-21

**CORE-10 details:**
- 10 questions, 0–4 scale ("Not at all" to "Most or all of the time")
- Max score = 40; mean = total/10
- Severity: ≤5 Healthy, 6–10 Low, 11–14 Mild, 15–19 Moderate, 20–24 Moderate-Severe, ≥25 Severe
- 2 items are "well-being" (positively scored), 8 are "problems" (standard scored)
- BACP-aligned, widely used in UK therapy
- Stored same as other assessments

**New `AssessmentType`**: add `'core10'`

---

### 4. Add new therapeutic tools to AllToolsHub

Three new tools directly matching the "minimum serious feature set":

**A. Trigger Tracker** (new component)
- `src/components/tools/anxiety/TriggerTracker.tsx`
- Simple: user logs a trigger event (situation → emotion → intensity 1-10 → response)
- Stored locally (or via `user_tool_entries` if logged in)
- Shows last 5 entries in a timeline list
- Goes in the **Patterns** section of `AllToolsHub`

**B. Session Preparation** (new component)
- `src/components/tools/session-prep/SessionPrep.tsx`
- 4 guided fields: "What happened this week", "How I felt", "What I want to bring to session", "Questions for my therapist"
- Saves to `user_tool_entries` as `tool_type: 'session_prep'`
- Goes into a new **Session Prep** section in `AllToolsHub`, or under existing "Preparation" section
- Therapists can see this via the clinical suite

**C. Weekly Reflection** (new component)
- `src/components/tools/session-prep/WeeklyReflection.tsx`
- 3 prompts: "What went well this week", "What challenged you", "One thing you'd do differently"
- Stored in `user_tool_entries`
- Goes under "Preparation" section

---

### 5. Assessment list page — add new assessments + clean up styling

**File:** `src/pages/Assessment.tsx`

Add DASS-21 and CORE-10 tiles to the assessment list with proper descriptions and icons. Also update `assessmentType` validation to include them. The header section becomes a proper clinical grid: 2 columns on mobile, with the "View History" at the bottom.

Also update `AssessmentCard.tsx` on Dashboard to show all 5 assessments OR cap at 3 and link "View all" — keep it at PHQ-9, GAD-7, WHO-5 for Dashboard (the 3 most frequent), and show DASS-21 + CORE-10 only on the full `/assessment` page.

---

### New files to create

| File | Purpose |
|---|---|
| `src/components/tools/anxiety/TriggerTracker.tsx` | Trigger log tool |
| `src/components/tools/session-prep/SessionPrep.tsx` | Session prep tool |
| `src/components/tools/session-prep/WeeklyReflection.tsx` | Weekly reflection tool |
| `src/components/tools/session-prep/index.ts` | Exports |

### Existing files to modify

| File | Changes |
|---|---|
| `src/index.css` | Clean green + white colour tokens |
| `src/hooks/useClinicalAssessments.ts` | Add DASS-21 + CORE-10 types, questions, scoring |
| `src/pages/Assessment.tsx` | Add DASS-21, CORE-10 tiles; update type validation |
| `src/components/assessments/AssessmentResults.tsx` | DASS-21 multi-score display, CORE-10 mean score |
| `src/components/tools/AllToolsHub.tsx` | Add Trigger Tracker, Session Prep, Weekly Reflection |
| `src/components/tools/anxiety/index.ts` | Export TriggerTracker |
| `src/components/tools/session-prep/index.ts` | Export new tools |

---

### Notes on scope

- **No database migration needed** — `responses` is already JSONB; DASS-21 subscores are derived from responses at runtime. `user_tool_entries` already exists for tool data storage.
- **AssessmentCard on dashboard** stays showing PHQ-9, GAD-7, WHO-5 only (3 is the right density for a dashboard card). Full list is at `/assessment`.
- **CORE-10 note**: 2 positively worded items (Q1: "I have felt OK about myself", Q5: "I have felt able to cope when things go wrong") are reverse-scored — code handles this in `getCORE10Score()`.
