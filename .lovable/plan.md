

# Gate Stability Sprint Days 2-7 Behind Premium

## Overview

Day 1 of the Stability Sprint remains free for all users. Days 2-7 require a premium subscription. When a free user completes Day 1 and returns for Day 2+, they see a premium upgrade prompt instead of the day's content.

## Changes

### 1. `src/pages/StabilitySprint.tsx`

- Import `useSubscription` hook
- After determining `currentDay` and `alreadyCompletedToday`, check if `currentDay > 1 && !isPremium`
- If so, render a premium gate card (lock icon, message like "Upgrade to continue your sprint", and the upgrade CTA buttons for monthly/annual) instead of `SprintDayContent`
- The "not started" preview screen still shows all 7 days listed, but days 2-7 get a small lock icon badge

### 2. `src/components/sprint/StabilitySprintBanner.tsx`

- Import `useSubscription`
- If the sprint is in progress, `currentDay > 1`, and user is not premium, show a message like "Upgrade to unlock Day X" instead of the normal "Continue Day X" CTA
- Button navigates to `/sprint` where they see the full premium gate

### 3. `src/components/sprint/SprintDayContent.tsx`

No changes needed -- the gate happens at the page level before this component renders.

## Technical Details

- Uses the existing `useSubscription()` hook which returns `{ isPremium, tier, ... }`
- The premium gate UI reuses the same upgrade pattern (monthly £7.99 / annual £63.99) already used in Circles and other premium features
- No database changes required -- gating is purely frontend logic
- Admin/moderator roles automatically bypass via the existing `isPremium` privilege bypass

