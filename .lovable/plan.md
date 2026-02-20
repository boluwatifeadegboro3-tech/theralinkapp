

## Add More Skills to the Skill Library

### Current State

The library has **20 skills** across 6 categories. Notable gaps:

| Category | Beginner | Intermediate | Advanced | Total |
|----------|----------|-------------|----------|-------|
| Breathing | 4 | 0 | 0 | 4 |
| Grounding | 2 | 2 | 0 | 4 |
| Cognitive | 0 | 4 | 0 | 4 |
| Behavioral | 2 | 1 | 0 | 3 |
| Emotional | 2 | 1 | 0 | 3 |
| Social | 0 | 2 | 0 | 2 |

**Key gaps:** Zero advanced skills anywhere. Social and emotional categories are thin. Breathing and cognitive have no difficulty spread.

### New Skills to Add (15 skills)

**Breathing (2 new)**
- **Alternate Nostril Breathing** (intermediate, 5 min) -- A yogic technique that balances the nervous system by breathing through one nostril at a time.
- **Breath Counting Meditation** (advanced, 10 min) -- Combine breath awareness with counting to build deep focus and calm racing thoughts.

**Grounding (2 new)**
- **Mindful Walking** (beginner, 10 min) -- Slow, intentional walking while paying attention to each step and physical sensation.
- **Safe Place Visualization** (advanced, 10 min) -- Build a detailed mental sanctuary you can return to whenever you feel overwhelmed.

**Cognitive (2 new)**
- **Cognitive Defusion** (beginner, 5 min) -- Observe your thoughts as passing events rather than facts, creating distance from unhelpful thinking.
- **Values Clarification** (advanced, 15 min) -- Identify what truly matters to you so decisions and actions align with your deeper priorities.

**Behavioral (2 new)**
- **Paced Breathing with Activity** (intermediate, 8 min) -- Combine controlled breathing with gentle movement to regulate energy levels.
- **Routine Anchoring** (advanced, 10 min) -- Attach new healthy habits to existing routines to build lasting behavioral change.

**Emotional (3 new)**
- **Emotional Scaling** (beginner, 3 min) -- Rate the intensity of your emotion on a 1-10 scale to create perspective and reduce overwhelm.
- **Loving-Kindness Meditation** (intermediate, 10 min) -- Direct warm wishes toward yourself and others to cultivate compassion and ease emotional pain.
- **Distress Tolerance: ACCEPTS** (advanced, 10 min) -- Seven strategies to tolerate painful emotions without making things worse.

**Social (4 new)**
- **Active Listening** (beginner, 5 min) -- Practice fully focusing on what someone is saying without planning your response.
- **Boundary Setting** (beginner, 5 min) -- Learn to say no respectfully and protect your energy in relationships.
- **GIVE Skills** (intermediate, 5 min) -- Maintain relationships by being Gentle, showing Interest, Validating, and using an Easy manner.
- **Assertive "I" Statements** (advanced, 8 min) -- Express your feelings and needs without blame, even in difficult conversations.

### After Addition

| Category | Beginner | Intermediate | Advanced | Total |
|----------|----------|-------------|----------|-------|
| Breathing | 4 | 1 | 1 | 6 |
| Grounding | 3 | 2 | 1 | 6 |
| Cognitive | 1 | 4 | 1 | 6 |
| Behavioral | 2 | 2 | 1 | 5 |
| Emotional | 3 | 2 | 1 | 6 |
| Social | 2 | 3 | 1 | 6 |
| **Total** | **15** | **14** | **6** | **35** |

### Technical Details

**Single database migration** -- Insert 15 rows into the `skill_library` table. Each row includes:
- `name`, `description`, `category`, `difficulty`, `duration_minutes`
- `instructions` -- Detailed, multi-step instructions (using `\n` separated steps) written in a warm, therapeutic tone consistent with existing skills
- `is_active` set to `true`
- `icon` set to `null` (icons are optional)
- `track_id` set to `null`

No code changes needed -- the existing `useSkillPractice` hook fetches all active skills dynamically, so the new skills will appear automatically.

### Files Changed

| File | Change |
|------|--------|
| Database migration | INSERT 15 new rows into `skill_library` |

