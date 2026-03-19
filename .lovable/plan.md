
## Current Dashboard Audit

The dashboard already has a progressive disclosure accordion in place. But the **above-the-fold section still has too many stacked pieces** that appear before the toggle, creating the overwhelm users feel:

**Currently always visible (above the accordion):**
1. `SubscriptionSuccessModal` (modal, fine)
2. `DashboardHeader`
3. `RiskFlagWarning` (conditional, fine)
4. `TherapistConsoleBanner` (therapist-only, fine)
5. `TherapistConnectionBanner` (conditional, fine)
6. **`RotatingPromoBanner`** — a promo card that auto-rotates every 6 seconds. Adds noise.
7. `DashboardGreeting` — greeting + subtitle + 2 links
8. **Streak pill row** — up to 3 badges (streak, shield used, shield ready/recharging)
9. `StabilitySprintBanner` (conditional)
10. `SpiralFollowUpHandler` / `SpiralHistoryCard` (conditional)
11. **`TodayFocusCard`** ✅ core, keep
12. **`ContinueTrackCard`** — premium only, adds a second action card right below TodayFocusCard
13. **`QuickActionHub`** ✅ core, keep (already dismissible per session)
14. **`MyTherapistCard`** — only renders if user has a therapist; returns null otherwise ✅
15. **`TherapistAssignmentsCard`** — only renders if pending assignments exist ✅
16. `WelcomeBackModal` (modal, fine)
17. `WeeklyCheckinPrompt` (conditional)
18. **`InlinePWANudge`** — always visible until dismissed
19. Accordion toggle

**Problems to fix:**

- **`RotatingPromoBanner`** sits right at the top before the greeting — it's the first content card users see, which is wrong for a mental health app. It should move inside the accordion or be shown far less prominently.
- **`DashboardGreeting`** has `mb-8` bottom margin that pushes the streak pills and everything below it down a lot. Reduce to `mb-4` or integrate the subtitle and links more compactly.
- **`ContinueTrackCard`** duplicates `TodayFocusCard`'s track CTA — if TodayFocusCard already shows "Continue Module X", showing a full separate card below it is redundant. Only show it if `TodayFocusCard` is NOT showing the track route.
- **Streak pill area** currently shows up to 3 separate pill elements. Consolidate into a single compact pill row with a max of 1-2 items shown.
- **`InlinePWANudge`** appears mid-page between `WeeklyCheckinPrompt` and the accordion toggle. This is good placement; no change needed.

## Plan

### 1. Move `RotatingPromoBanner` inside the accordion
Remove it from the above-fold area entirely. Place it at the top of the collapsible section. This removes the noisiest element from the landing view. For premium users it's already mostly empty (2 of 3 banners hidden), so this has minimal loss.

### 2. Compact the greeting section
- `DashboardGreeting`: reduce `mb-8` to `mb-2` — the Dashboard.tsx wrapper `div.mb-6` already provides spacing.
- Remove the "View Journal" and "View Activity" quick links from the greeting — these are already reachable via the bottom nav and add visual noise. (Or keep but make them text-only without icons to reduce footprint.)
- Integrate the streak pill into a single compact line: show `🔥 N-day streak` and at most one shield status in a single line, not a flex-wrap that could become 3 rows.

### 3. Suppress `ContinueTrackCard` when `TodayFocusCard` is already showing the track
- `TodayFocusCard` shows the track route when `activeTrackInfo` is set and mood/stress are OK.
- In Dashboard.tsx, derive a boolean `todayFocusIsTrack` = `todayCheckedIn && lastMood > 4 && lastStress < 7 && !!activeTrackInfo`.
- Conditionally render `ContinueTrackCard` only when `todayFocusIsTrack` is false.

### 4. Minor: reduce gap between sections above the fold
- Change accordion toggle `div.mb-6` wrapper to `div.mb-4` to tighten the bottom gap before the toggle.

---

## Files to Change

```text
src/pages/Dashboard.tsx
  - Remove <RotatingPromoBanner> from above-fold, place it first inside {progressExpanded && ...}
  - Reduce greeting wrapper from mb-6 to mb-4
  - Consolidate streak pills into a single compact line (max 2 items)
  - Add todayFocusIsTrack logic to suppress ContinueTrackCard when redundant

src/components/dashboard/DashboardGreeting.tsx
  - Reduce mb-8 → mb-2 on the outer div
  - Make the Journal/Activity links smaller / optional (remove icons, just text links)
```

No database changes needed. These are purely visual / layout changes.

**Result:** New users see: Header → Greeting (compact) → TodayFocusCard → QuickActionHub → (therapist cards if applicable) → accordion toggle. That's 3–4 meaningful items before the fold, with everything else one tap away.
