

# Plan: Spiral Interruption Redesign + Subscription Limit Removal + FeatureInfo Coverage

This plan covers three main areas: (1) ensuring subscribed users have zero feature limitations, (2) completely redesigning the "I'm Spiraling" button flow with evidence-based crisis intervention features, and (3) adding FeatureInfo tooltips to every section in the app.

---

## Part 1: Remove All Feature Limitations for Subscribed Users

**Current state**: The `useFeatureUsage` hook already checks `isPremium` and returns `true` for `checkCanUse` when subscribed. However, some components still show usage counters and limit UI to premium users.

**Changes**:
- **src/components/emergency/CalmNowModal.tsx**: Remove the "remaining uses" indicator display for premium users (already conditional but verify no leakage)
- **src/components/emergency/SpiralInterruptionModal.tsx**: Ensure the `limit` phase is never reached for premium users (already handled but verify)
- **src/lib/subscription.ts**: Confirm all three feature types return `Infinity` for premium/premium_annual tiers (already correct)
- No database changes needed -- enforcement is already correct at the hook level

---

## Part 2: Redesign "I'm Spiraling" Flow

Replace the current `EmergencyRegulationButton` redirect to `/support-chat` with a new self-contained modal flow. The new flow is designed around clinical spiral interruption principles with neutral language and no affirmations.

### New Phase Flow (3-7 minutes total)

```text
[Tap "I'm Spiraling"]
     |
     v
Phase 1: INTERRUPT (10s)
  - Full-screen dark overlay, countdown 5-4-3-2-1
  - Haptic burst on entry
  - Visual lock (no close, no choices)
  - Neutral label: "This is a spiral. You are here."
     |
     v
Phase 2: REGULATE (60-90s)
  - Paced breathing with expanding/contracting circle
  - Haptic sync on inhale/exhale
  - Optional audio tone (low hum)
  - No text except breath instruction
  - Auto-advances when complete
     |
     v
Phase 3: DUMP (60s max)
  - "Get it out of your head." prompt
  - Large textarea, no character limit guidance
  - Submit button locks the text (auto-containment)
  - Optional: skip button ("Nothing to say")
  - Locked text shown dimmed with lock icon after submit
     |
     v
Phase 4: TIME HORIZON (15s)
  - "The next 10 minutes." header
  - "What is one thing you can do right now?"
  - Predefined action buttons: Walk, Water, Pause, Message Someone
  - Tap selects one, auto-advances
     |
     v
Phase 5: TAG & EXIT
  - "What triggered this?" 
  - Quick-tap tags: Failure, Rejection, Control, Uncertainty, Shame, Other
  - Exit confirmation: "Has your state stabilised?" [Yes / Not yet]
  - "Not yet" loops back to Phase 2 (breathing)
  - "Yes" closes and saves session
```
If user re-enters within 30 minutes skip phase 3 
### New Files to Create

1. **src/components/emergency/spiral-v2/types.ts** -- New phase types, session data interface
2. **src/components/emergency/spiral-v2/InterruptPhase.tsx** -- Countdown with visual lock, haptics, neutral label
3. **src/components/emergency/spiral-v2/RegulatePhase.tsx** -- Paced breathing reusing `InterruptionBreathing` logic with haptics/audio
4. **src/components/emergency/spiral-v2/DumpPhase.tsx** -- Thought dump textarea with auto-lock after submit
5. **src/components/emergency/spiral-v2/TimeHorizonPhase.tsx** -- "Next 10 minutes" with predefined action buttons
6. **src/components/emergency/spiral-v2/TagExitPhase.tsx** -- Post-spiral tagging + exit confirmation
7. **src/components/emergency/spiral-v2/SpiralSessionModal.tsx** -- Main orchestrator modal managing all phases
8. **src/components/emergency/spiral-v2/index.ts** -- Exports

### Files to Modify

- **src/components/emergency/EmergencyRegulationButton.tsx** -- Replace navigate to `/support-chat` with opening the new `SpiralSessionModal`
- **src/utils/haptics.ts** -- Add a `strongBurst()` pattern for the interrupt phase

### Data Persistence (Pattern Tracking)

Create a new database table for spiral session tracking:

```sql
CREATE TABLE public.spiral_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  thought_dump TEXT,
  selected_action TEXT,
  trigger_tags TEXT[],
  state_stabilised BOOLEAN,
  looped_back BOOLEAN DEFAULT false,
  duration_seconds INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.spiral_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own spiral sessions"
  ON public.spiral_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own spiral sessions"
  ON public.spiral_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own spiral sessions"
  ON public.spiral_sessions FOR UPDATE
  USING (auth.uid() = user_id);
```

### Design Principles Applied
- **No affirmations/reassurance**: All text is neutral and factual ("This is a spiral", "You are here", "Get it out of your head")
- **Low-friction re-entry**: No onboarding, no reading walls -- tap button, immediately enter flow
- **Offline-safe core flow**: Phases 1-4 work entirely client-side. Data saves at the end (graceful failure if offline, cached in localStorage via IDB)
- **Short sessions**: Total flow is 3-7 minutes depending on breathing duration and dump time
- **Closable after Phase 1**: Exit button appears after the interrupt countdown completes

---

## Part 3: Add FeatureInfo to Every Section

### Sections Already Covered (11 total)
- Daily Check-In, Chat with Thera, Guided Tracks, Peer Circles, Assessments, Skill Practice, Mood Trends, Focus Areas, Daily Quote, Favorites, Upcoming Sessions

### Sections Missing FeatureInfo (to add)
- **WeeklyProgressSummary** -- "A snapshot of your week: mood averages, stress levels, and modules completed compared to last week."
- **ContinueTrackCard** -- "Pick up where you left off in your current learning track."
- **ReferralBanner** -- "Share your referral code with friends. Both of you get free premium days."
- **TherapistConnectionBanner** -- "Connect with a licensed therapist for professional guidance alongside your self-help journey."
- **TherapistAssignmentsCard** -- "Tasks and exercises assigned by your therapist for between-session practice."
- **TherapistChatWidget** -- "Send secure messages to your connected therapist."
- **EmergencyRegulationButton** (spiral button) -- "Immediate crisis support tool. Guides you through breathing, thought containment, and grounding in under 7 minutes."
- **DashboardInsightsRow / PatternInsights / AIInsightsPanel** -- "AI-generated patterns from your check-ins, identifying trends and suggesting focus areas."
- **ConsistencyNudgeBanner** -- Not applicable (contextual nudge, not a feature section)
- **PremiumUpgradeBanner** -- Not applicable (marketing, not a feature)

### Files to Modify for FeatureInfo
- `src/components/dashboard/WeeklyProgressSummary.tsx`
- `src/components/dashboard/ContinueTrackCard.tsx`
- `src/components/referral/ReferralBanner.tsx`
- `src/components/therapist/TherapistConnectionBanner.tsx`
- `src/components/therapist/TherapistAssignmentsCard.tsx`
- `src/components/client/TherapistChatWidget.tsx`
- `src/components/dashboard/DashboardInsightsRow.tsx` or `AIInsightsPanel.tsx`

### i18n Update
- Add new `featureInfo` keys to `src/i18n/locales/en/dashboard.json` for the missing sections

---

## Technical Summary

| Area | New Files | Modified Files | DB Migration |
|------|-----------|----------------|--------------|
| Subscription limits | 0 | 0-1 (verify only) | None |
| Spiral V2 flow | 8 | 2 | 1 (spiral_sessions table) |
| FeatureInfo coverage | 0 | ~8 + 1 i18n file | None |

