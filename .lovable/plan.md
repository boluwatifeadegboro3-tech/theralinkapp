# Plan

## 1. Bottom nav: hide on any downward scroll, show on any upward scroll

Header stays as-is (already non-sticky / stable).

Rewrite the scroll detector in `src/components/MobileBottomNav.tsx`:

- Drop the strict `currentY > lastScrollY` check and replace with a 2px threshold so the slightest finger flick hides it, and the slightest reverse flick brings it back.
- Always show when within 10px of top.
- Always show when within 10px of the bottom of the document (so the user sees the bar when they hit the end — matches the reference recording).
- Keep `translate-y-full` transition, 300ms ease-out, `env(safe-area-inset-bottom)` padding, and `requestAnimationFrame` throttling.

No other files touched for this fix; bottom padding on pages is already in place.

## 2. Smart routing from Moments (less mental load)

Today, tapping a tile in `MomentsGrid` and `BetweenSessionGrid` lands on a hub page (`/therapeutic-tools`, `/moments/faraway`, etc.) where the user has to pick again.

Change the Moment tiles to deep-link directly to the single most relevant tool, with the hub as a secondary "see more options" link inside that tool screen:

| Tile | Primary destination (1 tap to the tool) |
| --- | --- |
| I'm spiralling | `/emergency-calm?start=grounding` |
| I'm overwhelmed | `/emergency-calm?start=breathing` (4-7-8) |
| I need to ground myself | `/tools/body-scan` (slow body scan) — direct, no hub |
| I feel far away | `/tools/body-scan` (slow body scan) — direct, no hub |
| I'm angry | `/tools/tipp` (TIPP — temperature + intense movement) |
| I'm grieving | `/companions/grief-companion` |

Each landed-on tool screen gets a small "Try something else" link at the bottom that opens the relevant hub. The user keeps control, but the default is one tap to a working tool.

Same pattern applied to `BetweenSessionGrid` tiles where they currently land on a chooser.

## 3. Week-4 soft check-in

New one-screen modal `Week4ReflectionModal`:

- Trigger: `profile.created_at` is between 25 and 35 days ago, and a new `profiles.week4_reflection_answered_at` column is null. Shows once on dashboard mount, dismissible.
- Copy: "How's TheraLink fitting into your life? Is it helping? Are there moments where you're using it instead of reaching out to someone real?"
- Three options:
  1. It's helping alongside the people in my life
  2. I'm still figuring it out
  3. I'm using it instead of reaching out
- Stored in a new table `week4_reflections (user_id, answer, created_at)` for product signal.
- If answer is option 3 → next screen surfaces two soft CTAs: "Find a therapist" (`/therapist-marketplace`) and "Invite someone you trust" (existing therapist invite flow). Never blocking, never preachy.

DB migration: new column on `profiles`, new `week4_reflections` table with RLS (`auth.uid() = user_id` for select/insert).

## 4. Regulation toolkit audit — what's in TheraLink vs. missing

Mapping the user's list against the codebase (`src/components/tools/*`, `/emergency-calm`, `/companions`, `/circles`, `/therapist-marketplace`, `/journal`, etc.):

**Already in TheraLink**

- Paced breathing (4-7-8, box) — `emergency-calm`, breathing tools
- Grounding 5-4-3-2-1 — `tools/grounding`, Spiral flow
- Progressive muscle relaxation — `tools/pmr`
- Short movement prompts — inside several Moments
- Name & accept emotion — check-in flow, Thera AI
- Cognitive reframing — `tools/reframe`, CBT tools under `src/components/tools/anxiety` and `overthinking`
- Pause-Reflect-Choose — DBT tool in `emotional-regulation`
- Journaling (triggers, patterns, next steps) — `/journal`, `/reflections`
- Self-compassion statements — `tools/self-compassion`
- Trusted people / support groups — `/circles` (peer circles)
- Professional help — `/therapist-marketplace`, `/get-help`
- Mindfulness / meditation — `/companions`, `tools/mindfulness`
- Gratitude reflection — `tools/gratitude`
- Sleep / movement / nutrition awareness — surfaced in check-in tags, Focus Areas
- Pleasurable / mastery activities — Behaviour Change tools
- CBT/DBT structured tools — full `tools/` library
- Personal "regulation toolkit" — `/therapeutic-tools` hub
- Pattern detection, mood mapping, AI reflection, voice dumping, guided decompression, therapist continuity, crisis escalation — all present
- Pre-session digest for therapists — `generate-pre-session-digest` edge function
- Time/Focus-Area-aware greeting — `HeroGreeting` + `usePersonalizedGreeting`
- Focus-Area-aware Moments order — already in `MomentsGrid.orderForFocus`
- Adaptive check-in prompt — `lib/checkin/adaptivePrompts.ts`
- Voice note 30-day retention with keep-forever override — `enforce-retention` edge function
- Keyword crisis scan — `lib/riskDetection.ts`

**Not yet in TheraLink (to add as follow-ups)**

1. **Cold exposure** prompt (cold water on face/wrists). Add as a tile in the Physiological category of `/therapeutic-tools` and as the primary action of a new "I need to reset my body" micro-moment.
2. **TIPP** as a single guided flow (Temperature → Intense movement → Paced breathing → PMR, 4 steps, ~5 min). New tool at `/tools/tipp`. Used by the "I'm angry" Moment above.
3. **"I just need somewhere to be"** entry on dashboard — a quiet blank screen at `/sit` (the route already exists; promote it to a Moment tile and add a soft entry on the home screen above the Moments grid). No prompts, no timer.
4. **Resume-in-place for Journal & tool flows** — autosave draft to `localStorage` per route key, restore on next open with a "Pick up where you left off?" inline strip. Applies to `/journal`, `/reflections`, and multi-step tools.
5. **"Would you like to mention this in your next session?" nudge** — when `tool_entries` shows ≥3 "spiralling" Moment opens in 7 days, surface a one-line inline card on the dashboard above the next-session card. Dismissible. Not a notification.
6. **Soft suggestion to mention to therapist** is partially in `clinical-priority-and-insights` on the therapist side, but the client-side soft nudge does not exist yet.
7. **Week-4 reflection** (covered in section 3).
8. **One-primary-action audit** for tool/Moment screens — pass to harmonize hierarchy (one bold CTA, two muted alternates) on Moment landing pages, `/get-help`, `/therapeutic-tools` category screens.

Everything else on the user's list is already shipped.

## 5. QA

- iOS Safari + Android Chrome: nav hides on tiny down-flick, returns on tiny up-flick, visible at top and at bottom of page.
- Tap each Moment tile → lands on a tool, not a hub.
- New account aged >25 days sees Week-4 modal once; answer persists; option 3 surfaces soft support CTAs.
- TIPP, Cold reset, and `/sit` reachable from dashboard.
- Resume-in-place restores a half-written journal entry after closing the tab.
- Spiral counter ≥3/7d shows the inline soft nudge once per week.

## Technical notes

- Files touched: `MobileBottomNav.tsx`, `MomentsGrid.tsx`, `BetweenSessionGrid.tsx`, the six `src/pages/moments/*.tsx` landing pages, `Dashboard.tsx`, new `components/dashboard/Week4ReflectionModal.tsx`, new `pages/tools/TIPP.tsx` and `ColdReset.tsx`, small additions to `Sit.tsx`.
- New tables / columns via migration: `profiles.week4_reflection_answered_at timestamptz`, `week4_reflections` table with RLS.
- No changes to auth, billing, therapist portal data model, or i18n keys outside of new strings for the new screens.
