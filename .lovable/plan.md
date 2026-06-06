
# Calm the dashboard: pinned Journey pill → Today's Focus

The dashboard should answer one question on open: *"What's the best thing for me to do right now?"* Onboarding stays present but lightweight, then quietly retires.

## What changes on screen

**State A — Onboarding in progress (0–4 of 5 done, < 7 days old)**
A small pill sits near the top of the dashboard, above the hero greeting:

```
●  Your Journey  ·  3 / 5     ⌄
```

- Height ~36px, rounded-full, subtle primary tint, single line.
- Dismissible via a tiny `×` on the right (persists in localStorage, same key as today).
- Tapping the pill opens a **bottom sheet** ("Your first Theralink journey") listing only the *remaining* steps as tappable rows, each routing to its destination. Completed steps are summarised as "2 done" at the top of the sheet, not re-listed. The sheet contains the short explainer paragraph (the one we just wrote), so the dashboard itself stays quiet.

**State B — Onboarding complete (5/5) OR user dismissed the pill OR account ≥ 7 days old**
The pill is replaced by a single **Today's Focus** card near the top:

```
Today's Focus
You've been carrying overwhelm lately.
Continue your grounding journey  →
```

- One sentence of context + one primary action. No progress bars, no checklists.
- Tap → routes to the most relevant next step.

## How "Today's Focus" decides what to show

Priority order (first match wins), all read-only from existing data:

1. **Active risk flag** → "Let's slow things down together." → `/get-help` (already surfaced via RiskFlagWarning; Today's Focus defers in this case and renders nothing so we don't double-up).
2. **Session within 24h** → "You have a session tomorrow." → `/sessions` (defers if `SessionContinuityCard` is already showing).
3. **Unfinished Companion lesson** (last `user_tool_entries` row with `completed_at IS NULL` for a `co-…` tool) → "Continue *{companion name}*." → lesson route.
4. **Recent mood signal** from last 7 days of `check_ins` mapped through the user's `focus_areas`:
   - dominant tag = overwhelm/anxiety → "You've been carrying overwhelm lately. Continue your grounding journey." → journey.skill.route
   - dominant tag = low mood → "Heaviness has shown up a few times this week. A short Companion read might help." → journey.companion.route
   - dominant tag = sleep/rumination → "Evenings have felt loud. Try tonight's ritual." → `/ritual/evening`
5. **No signal yet** → "A 2-minute check-in is the gentlest place to start." → `/check-in`.

Copy stays clinical and plain (no hustle language, per project tone).

## Files touched

- **New** `src/components/dashboard/JourneyPill.tsx` — the pinned pill + bottom-sheet (uses existing shadcn `Sheet`, `Drawer` on mobile). Reads from `useFirstDayChecklist`.
- **New** `src/components/dashboard/TodaysFocusCard.tsx` — the single-answer card. Pure presentation; takes a resolved focus object.
- **New** `src/hooks/useTodaysFocus.ts` — runs the priority cascade above. Reuses `useDashboardData`, `useFocusLens`, `useSessionContinuity`, and a light query on `user_tool_entries` for the unfinished-companion case.
- **Edit** `src/pages/Dashboard.tsx`:
  - Remove `<GettingStartedChecklist />` from the top stack.
  - Insert `<JourneyPill />` directly under `WelcomeCard`, *above* `HeroGreeting`.
  - Insert `<TodaysFocusCard />` immediately below `HeroGreeting` (the prime "what now?" slot).
  - Pill renders only when: `!completed && !dismissed && accountAgeDays < 7`.
  - Card renders only when the pill does *not* render and the cascade returns a non-null focus.
- **Edit** `src/hooks/useFirstDayChecklist.ts` — add `accountAgeDays` (derived from `profile.created_at`) and a `remaining` helper. No schema change.
- **Keep** `GettingStartedChecklist.tsx` in the repo but unmount from Dashboard — it now lives only inside the bottom sheet's "see full journey" link (optional, opens `/app-guide` or a dedicated modal). Simpler: just delete its use; the sheet is enough.

No backend, no migrations, no new routes.

## Edge cases

- User dismisses the pill on day 2 → State B kicks in immediately; the checklist is forever gone from the dashboard surface (matches their intent).
- User completes 5/5 before day 7 → pill becomes the existing one-time celebration card (current behaviour), then State B from next visit.
- Today's Focus has nothing to say AND pill is hidden → render nothing. The dashboard simply opens with HeroGreeting + CheckInPromptCard. Empty is calmer than filler.

## Visual notes (Apple-like restraint)

- Pill: `bg-primary/8`, `border-primary/15`, `text-foreground/85`, dot indicator in `bg-primary`, no shadow.
- Today's Focus card: same cream gradient family already used (`#f5ede8 → #f0faf4`), `rounded-2xl`, single CTA in primary; no icon clutter, no progress bar, no eyebrow stack — just label, sentence, arrow link.
- Both elements left-pinned on desktop, max-w-xl, matching the rest of the column.
