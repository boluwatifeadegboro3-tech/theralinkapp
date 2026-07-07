## Next phase: Everything remaining

Ship the full deferred backlog in one pass. Grouped by track so it's reviewable.

---

### 1. Copy, empty & loading states (app-wide)

**Client surfaces**
- Bottom nav / primary CTAs → "What's on your mind?", "Put it down", "How are you, really?", "Let's begin", "You're all set".
- Dashboard cards get one-line "why": Journal, Find a therapist, Reflections, Skill library, Check-in.
- Rewritten empty states: Journal list, Reflections, Therapist card (not connected), Check-in history, Notifications, Skill library, Companions, Activity feed. Each ends with one concrete next action.
- Contextual loading strings replace generic "Loading…" on the same screens.

**Therapist surfaces**
- Empty states on Dashboard, Recent check-ins, Clients, Assignments, Session notes, Alerts.
- Loading: "Preparing your workspace…", "Building session summary…"
- Audit `ClientDetailSheet`, `RecentCheckInsPanel`, insights — every tag routed through `formatFeelingTagWithEmoji`, no raw keys leak.

**Delight toasts (calm, not gamified)**
- First journal → "✨ Nice start."
- 7-day streak → "🌿 You're building a healthy habit."
- Today's focus done → "One small step is still progress."
- Therapist connection accepted → "You're connected and ready whenever you need support."

### 2. Global motion system

- Add `framer-motion` page transitions to the client app shell + therapist console (fade + 8px rise, 220ms).
- Standard `hover-scale` + `story-link` utilities applied to primary cards, nav items, CTAs.
- Animated success ticks on check-in submit, journal save, assignment complete.
- Respect `prefers-reduced-motion` everywhere.

### 3. Design-token audit (spacing / radii / shadows / type)

- Sweep `src/pages/*` and `src/components/**` for hard-coded `text-white`, `bg-white`, `bg-black`, arbitrary `bg-[#…]`, ad-hoc `rounded-*`, ad-hoc `shadow-*`. Replace with semantic tokens from `index.css`.
- Unify card padding (`p-5`/`p-6`), radius (`rounded-xl` = 0.75rem), shadows (`shadow-sm` / `shadow-elegant`), icon sizing (16 / 20 / 24), typography scale (`text-xs / sm / base / lg / xl / 2xl` only).
- Standardise button variants — no one-off inline gradients.

### 4. Thera AI cross-session memory + predictive prompts

- Extend `useMemoryFacts` reads into the Thera chat system prompt: last 5 durable facts + last 3 check-in themes + current focus area.
- Add a lightweight "Last Tuesday you mentioned …" opener when a matching memory exists and >5 days have passed.
- Personalised prompt suggestions on Reflect / Journal / Check-in surfaced from recent themes (`check_in_themes` + `user_memory_facts`), max 3, dismissible.
- All memory retrieval stays server-side in the existing edge functions — no new secrets.

### 5. Files touched (indicative)

**Copy pass:** `Dashboard.tsx`, `Reflect.tsx`, `JournalNewEntry.tsx`, `Sit.tsx`, `SkillLibrary.tsx`, `Notifications.tsx`, `Activity.tsx`, `TherapistDashboardView.tsx`, `RecentCheckInsPanel.tsx`, `ClientDetailSheet.tsx`, `tagLabels.ts`, bottom nav component, dashboard cards.

**Motion:** new `src/components/motion/PageTransition.tsx`, applied in `App.tsx` route wrappers; utility classes on primary CTAs.

**Design audit:** repo-wide sed for common offenders, then targeted edits.

**Thera memory:** `supabase/functions/ai-chat/*` (system-prompt assembly), `useMemoryFacts.ts` (expose recent facts hook), new `PromptSuggestions.tsx`.

### 6. Explicitly still deferred

- Full security hardening (HSTS/CSP/CSRF/session-timeout/rate-limit expansion).
- Native haptics beyond existing `haptics.ts` hooks.
- Any schema changes — memory/predictive uses existing tables.

---

Given the size, expect this to land across **3 sequential batches** so each can be verified before the next:
1. **Copy + empty/loading + delight toasts** (lowest risk, highest visible polish).
2. **Design-token audit + motion system** (visual consistency + feel).
3. **Thera memory + predictive prompts** (behavioural depth).

Approve to start with batch 1.