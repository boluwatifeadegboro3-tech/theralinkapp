## What's being changed and why

The user image shows the GoalSelector ("What brings you here?") screen. They want four independent changes:

1. **"What brings you here?" — make it fully customisable** — both screens: the pre-signup `PreSignupQuestionnaire` (uses `QUESTIONNAIRE_QUESTIONS` from `questionnaireConfig.ts`) and the post-signup `GoalSelector` (has its own hardcoded `GOALS` array). Both need to pull from the central config so everything is editable in one place.
2. **Starter plan → 20 clients instead of 10** — update `THERAPIST_TIERS.starter.clientLimit` from `10` to `20` and the matching `features` label string in `src/lib/therapistSubscription.ts`. That single file is the source of truth consumed by the subscription card, the feature gate, and the edge function.
3. **Only AI Session Prep locked to Starter; unlock Workspace and Insights for free tier** — currently Workspace (`requiredTier="starter"`), Insights (`requiredTier="starter"`), and Session Prep (`requiredTier="starter"`) are all gated. The request is to keep only Session Prep gated, so Workspace and Insights drop their `<TherapistFeatureGate>` wrappers. The availability sub-tab inside Workspace stays gated at `pro`.
4. **"Any time" in schedule session** — `MINUTES` in `ProposeSessionDialog.tsx` only has `['00', '15', '30', '45']`. Change to all 60 minutes (00–59) so therapists can propose any exact time.  the time should start from 12am and should circle 24 hours from 1 to 12

---

### Files to edit


| File                                                | Change                                                                                                                   |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `src/lib/therapistSubscription.ts`                  | `starter.clientLimit` 10 → 20, features label "10 clients" → "20 clients"                                                |
| `src/components/onboarding/GoalSelector.tsx`        | Move `GOALS` array into `questionnaireConfig.ts` as `GOAL_OPTIONS`, import from there                                    |
| `src/config/questionnaireConfig.ts`                 | Export new `GOAL_OPTIONS` constant (array of `{id, label, icon}`) — same values as today but now centrally configurable  |
| `src/pages/Therapist.tsx`                           | Remove `<TherapistFeatureGate>` wrapper from `insights` and `workspace` tabs (Session Prep gate stays)                   |
| `src/components/therapist/ProposeSessionDialog.tsx` | Replace `MINUTES = ['00','15','30','45']` with all 60 minutes `Array.from({length:60},(_,i)=>String(i).padStart(2,'0'))` |


---

### Detail: GoalSelector config centralisation

`src/config/questionnaireConfig.ts` will gain:

```ts
export interface GoalOption {
  id: string;
  label: string;
  icon: string;
}

export const GOAL_OPTIONS: GoalOption[] = [
  { id: 'anxiety',          label: 'Anxiety & Worry',            icon: '😰' },
  { id: 'stress',           label: 'Stress & Burnout',           icon: '🔥' },
  { id: 'depression',       label: 'Low Mood & Depression',      icon: '😔' },
  { id: 'overthinking',     label: 'Overthinking & Rumination',  icon: '🧠' },
  { id: 'relationships',    label: 'Relationship Challenges',    icon: '💔' },
  { id: 'self_worth',       label: 'Self-Worth & Confidence',    icon: '💪' },
  { id: 'focus',            label: 'Focus & Productivity',       icon: '🎯' },
  { id: 'life_transitions', label: 'Life Transitions',           icon: '🦋' },
  { id: 'trauma',           label: 'Trauma & Past Events',       icon: '🛡️' },
];
```

`GoalSelector.tsx` replaces its local `GOALS` const with `import { GOAL_OPTIONS } from '@/config/questionnaireConfig'`.

The pre-signup questionnaire already reads from `QUESTIONNAIRE_QUESTIONS` — no logic changes there, just the config file gains the new export.

---

### Therapist tier gate changes (Therapist.tsx)

Before:

- `insights` tab → `<TherapistFeatureGate requiredTier="starter">` ✓ gated
- `session-prep` tab → `<TherapistFeatureGate requiredTier="starter">` ✓ gated
- `workspace` tab → `<TherapistFeatureGate requiredTier="starter">` ✓ gated

After:

- `insights` tab → no gate, renders directly
- `session-prep` tab → `<TherapistFeatureGate requiredTier="starter">` — only this stays
- `workspace` tab → no gate, renders directly
- availability sub-tab inside Workspace stays at `pro` (no change needed there)

Also update `THERAPIST_TIERS.free.features` to mention the newly unlocked features so the Free plan card is accurate.

---

### Minutes picker change

Replace the 4-option constant with a full 0–59 minute list. The select dropdown will scroll — that's fine for exact time selection.