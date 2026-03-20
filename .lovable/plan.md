
## Hero section redesign — `src/pages/Dashboard.tsx` only

### What changes and why

**1. Remove the quote entirely**
The `getPersonalizedQuote` import and the quote block (`my-3 pl-4 border-l-2`) go. Replace with a "Today's focus" prompt — a short, therapy-toned action sentence that rotates daily based on the user's goals. This shifts the tone from Calm/Headspace → Theralink (structured, clinical).

**2. Streak line — less gamified**
Current: `🔥 2-day streak — well done`  
New: `Consistency · 2 day streak` — no flame emoji, smaller muted text, reads like a stat not a game reward. Keep the milestone sparkle only on 7+ days so it earns it.

**3. Add a primary action card ("Recommended next step")**
After the focus prompt, a compact card that always answers "what should I do now?":
- If **not checked in today** → "Complete today's check-in" → `/check-in`
- If **checked in, no exercises done today** → "Recommended exercise: Thought challenge" (3 min) → opens tools modal
- If **checked in and exercises done** → "Open your journal" → `/journal`

This replaces the old check-in card (which was only shown when not checked in) with a smarter persistent card that always gives direction.

**4. Spacing**
The hero arch currently has `pt-8 pb-6`. We keep that. The gap between the focus prompt and the action card is `mt-3`. The whole hero content is tight and flows: Greeting → Subtitle → Streak → Focus prompt → Action card. No dead space.

### New hero structure (visual)

```text
┌─────────────────────────────────────────┐
│  Good morning, Sam                       │
│  You've checked in today.               │
│  Consistency · 2 day streak             │
│                                         │
│  Today's focus                          │
│  Notice what thoughts increased         │
│  your stress today.                     │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 💡 Recommended                  │   │
│  │ Thought challenge  · 3 min  [→] │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘

YOUR PROGRESS
```

### Today's focus prompts — implementation detail
Create a small inline array of ~10 goal-mapped prompts (keyed by `onboarding_goals` like anxiety, burnout, relationships, etc.) that rotates by `dayOfYear % prompts.length`. No external dependency — all inline in Dashboard.tsx.

Example prompts:
- anxiety: "Notice what triggered worry today and how your body responded."
- burnout: "Identify one boundary you upheld or one you wish you had."
- general: "What challenged you emotionally today, and how did you handle it?"

### Recommended next step logic
```tsx
const getNextStep = () => {
  if (!todayCheckedIn) return { label: 'Complete today's check-in', sub: 'Takes 2 minutes', to: '/check-in', external: false };
  if (/* no tool used today via localStorage */) return { label: 'Thought challenge', sub: 'Recommended · 3 min', action: () => setToolsOpen(true), external: false };
  return { label: 'Open your journal', sub: 'Reflect on today', to: '/journal', external: false };
};
```
Tool usage check: use `localStorage.getItem('last_tool_date')` — set when a tool is opened, compare to today's date string.

### Files changed
- `src/pages/Dashboard.tsx` only — remove quote import/logic, add focus prompt array, replace streak line, replace old check-in card with smart next-step card.
