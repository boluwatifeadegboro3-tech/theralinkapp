
## Assessment: Already Largely Done

The previous implementation already delivered:
- Progressive disclosure accordion (collapsed by default for new users, persisted in localStorage)
- All secondary sections inside the accordion: DailyQuote, DailyWellnessGoals, WeeklyChallengeCard, FavoritesSection, secondary engagement grid, DashboardInsightsRow, DashboardMainGrid
- Above-fold is already slim: Greeting + streak, TodayFocusCard, QuickActionHub, MyTherapistCard, TherapistAssignmentsCard
- `InstallPrompt` component already exists and is rendered at the bottom of the page

## Remaining Gap: iOS + Desktop Users Never See the Install Nudge

`InstallPrompt` only fires when the browser emits `beforeinstallprompt` (Chrome on Android/Desktop). **iOS Safari users — a major share of mobile** — never get that event, so they never see any install guidance. Joel's question "Is it downloadable onto phones?" would go unanswered for all iOS users.

## What to Build

### 1. Inline PWA nudge banner in the dashboard (above the accordion)

Add a small dismissible inline card — **not a floating overlay** — that appears between `WeeklyCheckinPrompt` and the accordion toggle. It:
- Shows once (dismissed state stored in `localStorage('pwa-nudge-dismissed')`)
- Detects iOS (`/iPhone|iPad|iPod/.test(navigator.userAgent)`) and shows iOS-specific instructions: "Tap Share → Add to Home Screen"
- For Android/Desktop (where `beforeinstallprompt` will handle the native prompt), shows a simpler "Install the app" message with a tap-to-trigger button
- Hides automatically if already running in `standalone` mode

### 2. Minor: Rename accordion label

Change "Your progress & explore" to "More — progress & explore" to better signal there's more content below.

---

## Files to Change

```text
src/components/InstallPrompt.tsx
  - Add a new named export: InlinePWANudge
  - Detects iOS vs Android/Desktop
  - iOS: shows static instructions (Share → Add to Home Screen)
  - Android/Desktop: hooks into the existing deferredPrompt logic
  - Dismissible, persisted in localStorage('pwa-nudge-dismissed')
  - Hides in standalone mode

src/pages/Dashboard.tsx
  - Import InlinePWANudge from InstallPrompt
  - Render it between WeeklyCheckinPrompt and the accordion toggle
  - Change accordion label to "More — progress & explore"
```

No database changes needed.
