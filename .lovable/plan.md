
## Dashboard Redesign — 3-Layer Architecture + Hero Arch

### What the user wants
A complete UX overhaul of `src/pages/Dashboard.tsx` following Calm/Apple Health patterns:
- The arch/tombstone hero shape seen in the uploaded onboarding screenshot — a soft curved top container
- 3 layers only, each answering one question
- Maximum 5 items per section, generous whitespace, 1 primary action

---

### Layer 1 — HERO (What should I do right now?)

An arched card at the top (CSS `border-radius: 50% 50% 0 0 / 30%` on top edge, or a tall rounded pill shape in SVG-free CSS) containing:
- Time-based greeting: "Good morning, Sam"
- Soft subtitle: "Consistency builds emotional stability."
- Streak badge inline (small, not prominent)
- **One big action card** — today's check-in status. If not checked in: "Start today's check-in" button. If already checked in: shows mood + streak confirmation.

**Remove from hero**: DailyQuote, WeeklyCheckinPrompt, DailyWellnessGoals, Wind reset card, TodaysPractice — all move to Layer 3 or are removed.

---

### Layer 2 — PROGRESS (People stay when they see progress)

A compact horizontal stats strip (3 stats max):
- 🔥 Streak: `4 days`
- ✅ Check-ins: `12 total`
- 📈 Mood trend: `Improving` / `Stable` / `Needs attention`

A mini 7-dot activity heatmap row beneath it (reuse existing logic from WeeklyProgressSummary).

Link → "View full progress" → `/progress`

---

### Layer 3 — BETWEEN-SESSION SUPPORT (Tools grouped, max 5 tiles)

Section title: "Between-session support"

5 tiles in a 2+3 or 2-column grid:
1. **Journal** → `/check-in` (daily reflection)
2. **Regulate emotions** → `/emergency-calm`
3. **Guided tracks** → `/tracks`
4. **Therapeutic tools** → `/progress` (opens AllToolsHub)
5. **Crisis support** → `/emergency-calm` (spiral)

Each tile: icon + label + one-line description. Compact, tap-friendly.

---

### Layer 4 — THERAPIST (Conditional — only if connected)

Reuse `MyTherapistCard` as-is. It already returns `null` when no therapist. Keep `TherapistAssignmentsCard` too. These only render when relevant — making the app feel "intelligent".

---

### Files to change

**`src/pages/Dashboard.tsx`** — Full restructure:
- Remove: `DailyWellnessGoals`, `WeeklyCheckinPrompt`, `DailyQuote`, `SpiralHistoryCard`, `TodaysPractice`, the Wind reset card, and the "Insights & Progress" link card
- Add: Arch hero section, compact progress strip, 5-tile support grid

**`src/components/dashboard/DashboardGreeting.tsx`** — Update subtitle copy to "Consistency builds emotional stability." or similar calming line

**The arch shape** — pure CSS, no SVG. A `div` with:
```css
border-radius: 50% 50% 0 0 / 40% 40% 0 0;
```
Applied to the hero container with a soft primary/sage tinted background.

---

### What stays on `/progress` (unchanged)
All the analytics, AllToolsHub, TrendChart, FocusAreas, WeeklyProgressSummary, assessments — all exactly as built. The dashboard just links there cleanly from Layer 2 and Layer 3.

---

### What gets removed from dashboard entirely
- `DailyQuote` (nice but adds noise)
- `WeeklyCheckinPrompt` (lives on /progress)
- `DailyWellnessGoals` (lives on /progress)
- `SpiralHistoryCard` (lives on /progress under trends)
- `TodaysPractice` (moved into Layer 3 tile)
- Wind reset card (becomes Layer 3 tile)
- Insights & Progress nav card (Layer 2 handles this)

### Only `src/pages/Dashboard.tsx` changes significantly.
