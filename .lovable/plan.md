

## Therapist Console — Grouped Sections + "How It Works" Guide

### Problem
The dashboard currently stacks 8 sections linearly (greeting, stats, triage, table, insights, prep, activity, actions). It feels packed. The user dashboard groups related content into clean layers. We should do the same here, and add an onboarding explainer section.

### New grouped layout

```text
┌─────────────────────────────────────────┐
│ HEADER                                  │
├─────────────────────────────────────────┤
│ GREETING + OVERVIEW CARDS (Layer 1)     │
│  Greeting bar + 4 stat cards            │
│  + Subscription banner if applicable    │
├─────────────────────────────────────────┤
│ CLIENT MANAGEMENT (Layer 2)             │
│  Section heading: "Your Clients"        │
│  → Needs Attention list                 │
│  → Client List table                    │
│  Clean border, grouped visually         │
├─────────────────────────────────────────┤
│ INTELLIGENCE & PREP (Layer 3)           │
│  Section heading: "Insights & Prep"     │
│  → Weekly Insights                      │
│  → Session Preparation preview          │
│  Grouped as "clinical intelligence"     │
├─────────────────────────────────────────┤
│ ACTIVITY & ACTIONS (Layer 4)            │
│  → Recent Activity feed                 │
│  → Quick Actions bar                    │
├─────────────────────────────────────────┤
│ HOW IT WORKS (Layer 5) — collapsible    │
│  Accordion or card-based explainer      │
│  explaining each console feature        │
├─────────────────────────────────────────┤
│ SECONDARY TABS (unchanged)              │
└─────────────────────────────────────────┘
```

### Changes

#### 1. `src/pages/Therapist.tsx` — Group sections into layers
- Wrap related sections in `<section>` elements with section headings (like the client dashboard's "Between-session support" pattern)
- **Layer 1**: Greeting + Stats + Subscription — as-is, just wrapped
- **Layer 2**: "Your Clients" — groups ClientTriageList + ClientListTable under one heading
- **Layer 3**: "Insights & Preparation" — groups WeeklyInsightsSummary + SessionPrepPreview
- **Layer 4**: RecentActivityFeed + QuickActionsBar
- **Layer 5**: `<HowItWorksSection />` — new component, collapsible
- Add spacing between layers (`mb-8`) with subtle section headings using the same `text-sm font-bold text-primary uppercase tracking-wide` style from the client dashboard

#### 2. New: `src/components/therapist/HowItWorksSection.tsx`
A collapsible section explaining each console feature. Uses Accordion from shadcn/ui.

Items:
- **Practice Overview** — "See your active clients, who needs attention, mood trends, and engagement at a glance."
- **Needs Attention** — "Clients flagged for mood decline, inactivity, or distress are surfaced here so you can prioritize outreach."
- **Client List** — "Your full client roster with status tags, mood trends, and engagement levels. Click any row for details."
- **Weekly Insights** — "AI-generated intelligence on base-wide trends — mood improvements, anxiety spikes, and engagement patterns."
- **Session Preparation** — "Get AI-powered summaries of each client's recent activity, mood, and tool usage before your session."
- **Assignments** — "Create and track homework exercises, reflection tasks, and guided tracks for your clients."
- **Workspace** — "Private clinical workspace for session notes, treatment goals, and observations — not shared with clients."
- **Moderation** — "Manage peer support circles you moderate, log sessions, and track earnings."

Each item: icon + title + 1-2 sentence description. Collapsed by default. Session-dismissed (won't keep re-appearing).

#### 3. `src/components/therapist/index.ts` — Export new component

### Files

| File | Action |
|---|---|
| `src/pages/Therapist.tsx` | Restructure into 5 grouped layers |
| `src/components/therapist/HowItWorksSection.tsx` | New — collapsible feature explainer |
| `src/components/therapist/index.ts` | Add export |

