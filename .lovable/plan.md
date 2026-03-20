
## Guided Therapy Exercises — Full Restructure

### Summary of all requested changes

**1. Dashboard tiles — fix routing**
- "Journal" tile: change `to` from `/check-in` → `/journal`
- "Regulate emotions" tile: stays at `/emergency-calm` (correct — grounding is already there)
- "Crisis support" tile: stays at `/emergency-calm` for now (it already goes there; this is the correct page)
- The `EmergencyCalm` page already has breathing + grounding (5-4-3-2-1) + body scan, so grounding techniques are already inside regulate emotions ✓

**2. Therapeutic tools tile label** — rename from "Therapeutic tools" to "Guided exercises" and update description to "Evidence-based therapy exercises"

**3. AllToolsHub — complete rebuild** into therapy framework sections with the clinical structure the user outlined. Map existing tool components into the new framework sections.

### New `AllToolsHub` structure

**Header**: "Guided Therapy Exercises" + subtitle "Evidence-based exercises used between sessions"

**Section 1 — Thinking** (CBT)
- Thought challenge → `<ThoughtChallenger />` · 3–5 min
- Cognitive distortions (new lightweight card — maps to ThoughtChallenger with distortions focus)
- Belief examination → `<InnerCriticTranslator />` · 5 min
- Worry tree → `<WorryTree />` · 3 min

**Section 2 — Emotions**
- Breathing regulation → link to `/emergency-calm` (breathing sequence already exists)
- Grounding exercise → link to `/emergency-calm` (5-4-3-2-1 already exists)
- TIPP skill → `<TIPPSkillTool />` · 5 min
- Urge surfing → `<UrgeSurfingTimer />` · 15 min

**Section 3 — Patterns** (Behaviour)
- Exposure ladder → `<ExposureLadder />` · 10 min
- Behaviour log → `<BehavioralActivationLog />` · 5 min
- Rumination timer → `<RuminationTimer />` · 10 min
- Energy audit → `<EnergyAudit />` · 5 min

**Section 4 — Session prep** (Differentiation)
- Safe place visualisation (new simple inline exercise)
- Worry time scheduler → `<WorryTimeScheduler />` · 5 min
- Change readiness → `<ChangeReadinessWorksheet />` · 10 min

**Section 5 — Quick support**
- 2-minute reset → link to `/emergency-calm`
- Focus block → `<FocusBlockScheduler />` · Pomodoro

### UX per tool card
Each card shows:
- Title (bold)
- 1-line description
- ⏱ time estimate badge
- On click → opens the tool component inline within the modal (existing pattern preserved)

### "From your therapist" section
At the top of the hub (above all sections), show a `TherapistAssignedTools` block that queries `therapist_assignments` from the existing hook for any `tool`-type assignments. If a connected therapist has assigned tools, they appear here first. If none, the section is hidden.

### Journal privacy note
Journal tile on dashboard now routes to `/journal` (not `/check-in`). The Journal page (`src/pages/Journal.tsx`) already shows past entries + new entry button — no changes needed to that page. Journal entries (stored in `check_ins.reflection_text`) are already visible to connected therapists via the existing `therapist_can_view_client` RLS policy — no DB changes needed.

### Files changed
1. **`src/pages/Dashboard.tsx`** — change journal tile `to` from `/check-in` to `/journal`; rename "Therapeutic tools" tile label/description
2. **`src/components/tools/AllToolsHub.tsx`** — full rebuild with 5 framework sections + therapist-assigned block at top + time estimates + cleaner card UI

### No DB changes needed
- Therapist journal access is already covered by `therapist_can_view_client` RLS on `check_ins`
- Therapist assignment display reuses existing `TherapistAssignmentsCard` data
