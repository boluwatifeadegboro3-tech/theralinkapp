

# Dialog Sizing and Spacing Standardization

## Overview

This plan standardizes the sizing and spacing of all dialog/modal overlays across the THERALINK application. Currently, there's inconsistency in how dialogs are sized - some use `max-w-md`, others use `max-w-lg`, `max-w-2xl`, or `sm:max-w-md` variants. This creates a fragmented user experience.

## Current State Analysis

After reviewing all 30 files containing dialogs, here are the current sizing patterns:

| Pattern | Files Using It |
|---------|---------------|
| `max-w-md` | CheckIn.tsx, WeeklyOutcomeCheckin.tsx, CalmNowModal.tsx, SpiralInterruptionModal.tsx |
| `sm:max-w-md` | UpgradeModal.tsx, TrialExpiredModal.tsx, AchievementUnlockModal.tsx, ScheduleVideoModal.tsx |
| `max-w-lg` | SessionNotes.tsx, CreateAssignmentDialog.tsx |
| `max-w-2xl` | TherapistProfile.tsx, CredentialReviewModal.tsx, TherapistUpgradeModal.tsx |
| `max-w-3xl` | ProgressReportGenerator.tsx |
| No explicit width | InviteClientDialog.tsx, PrivacySettings.tsx, RiskFlagCard.tsx, WorryTimeScheduler.tsx |

## Proposed Standardization

### Size Categories

Create three standard dialog sizes based on content type:

```text
SMALL (max-w-sm → 384px)
├── Simple confirmations
├── Single input dialogs
└── Alert-style messages

MEDIUM (max-w-md → 448px)
├── Forms with 2-3 fields
├── Standard content dialogs
├── Subscription/upgrade modals
└── Default for most dialogs

LARGE (max-w-2xl → 672px)
├── Complex forms (5+ fields)
├── Preview content (reports)
├── Detailed profiles
└── Multi-step workflows
```

### Spacing Standardization

Update the base `DialogContent` component in `src/components/ui/dialog.tsx`:

| Property | Current | Proposed |
|----------|---------|----------|
| Default max-width | `max-w-lg` | `max-w-md` |
| Padding | `p-6` | `p-6` (keep) |
| Gap | `gap-4` | `gap-4` (keep) |
| Mobile width | `w-full` | `w-[calc(100%-2rem)]` |
| Mobile margin | none | `mx-4` (implicit via calc) |
| Max height | none | `max-h-[90vh]` |
| Overflow | none | `overflow-y-auto` |
| Border radius | `sm:rounded-lg` | `rounded-xl` |

### Mobile-Specific Adjustments

For mobile devices (under 768px):
- Reduce horizontal padding from `p-6` to `p-4`
- Ensure dialogs don't touch screen edges (4rem total margin)
- Add safe-area padding for notched devices

## Implementation Details

### 1. Update Base Dialog Component

**File:** `src/components/ui/dialog.tsx`

Changes to `DialogContent`:
- Add default `max-h-[90vh]` to prevent overflow
- Add `overflow-y-auto` for scrollable content
- Update responsive sizing: `w-[calc(100%-2rem)] sm:w-full`
- Increase border radius to `rounded-xl` for softer feel
- Add responsive padding: `p-4 sm:p-6`

### 2. Categorize and Update Individual Dialogs

**Small Dialogs (max-w-sm):**
| File | Dialog Purpose |
|------|---------------|
| `PrivacySettings.tsx` | Clear history confirmation |
| `InviteClientDialog.tsx` | Single email input |
| `RiskFlagCard.tsx` | Resolve flag with notes |
| `TherapistAssignmentsCard.tsx` | Complete assignment |

**Medium Dialogs (max-w-md) - Default:**
| File | Dialog Purpose |
|------|---------------|
| `CheckIn.tsx` | Support modal, Crisis modal |
| `WeeklyOutcomeCheckin.tsx` | Weekly check-in |
| `CalmNowModal.tsx` | Emergency calm |
| `SpiralInterruptionModal.tsx` | Spiral interruption flow |
| `UpgradeModal.tsx` | Subscription upgrade |
| `TrialExpiredModal.tsx` | Trial expired |
| `AchievementUnlockModal.tsx` | Achievement unlock |
| `ScheduleVideoModal.tsx` | Schedule video call |
| `SessionNotes.tsx` | Circle session notes |
| `WorryTimeScheduler.tsx` | Process worry |
| `SkillPracticeModal.tsx` | Skill practice |
| `ModerationTab.tsx` | Log session |
| `CircleCard.tsx` | Report issue |

**Large Dialogs (max-w-2xl):**
| File | Dialog Purpose |
|------|---------------|
| `TherapistProfile.tsx` | Full therapist profile |
| `CredentialReviewModal.tsx` | Admin credential review |
| `TherapistUpgradeModal.tsx` | Therapist subscription tiers |
| `CreateAssignmentDialog.tsx` | Multi-field assignment form |
| `ProgressReportGenerator.tsx` | Report preview (max-w-3xl) |

### 3. Update Close Button Positioning

Ensure consistent close button placement:
- Position: `right-4 top-4`
- Size: `h-4 w-4` icon
- Accessibility: `sr-only` label

### 4. Add DialogScrollContent Variant

Create a new variant for scrollable dialogs with fixed headers/footers:

```typescript
const DialogScrollContent = React.forwardRef<...>(
  ({ className, children, ...props }, ref) => (
    // Fixed header area
    // Scrollable content area
    // Fixed footer area (optional)
  )
);
```

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/ui/dialog.tsx` | Update base component with new defaults |
| `src/components/settings/PrivacySettings.tsx` | Change to `max-w-sm` |
| `src/components/therapist/InviteClientDialog.tsx` | Add `max-w-sm` |
| `src/components/moderator/RiskFlagCard.tsx` | Add `max-w-sm` |
| `src/components/therapist/TherapistAssignmentsCard.tsx` | Add `max-w-sm` |
| `src/components/therapist/ModerationTab.tsx` | Add `max-w-md` |
| `src/components/tools/anxiety/WorryTimeScheduler.tsx` | Add `max-w-md` |
| `src/components/circles/CircleCard.tsx` | Add `max-w-md` |
| `src/components/subscription/UpgradeModal.tsx` | Change `sm:max-w-md` to `max-w-md` |
| `src/components/subscription/TrialExpiredModal.tsx` | Change `sm:max-w-md` to `max-w-md` |
| `src/components/achievements/AchievementUnlockModal.tsx` | Change `sm:max-w-md` to `max-w-md` |
| `src/components/communication/ScheduleVideoModal.tsx` | Change `sm:max-w-[425px]` to `max-w-md` |
| `src/components/circles/SessionNotes.tsx` | Change `max-w-lg` to `max-w-md` |
| `src/components/therapist/CreateAssignmentDialog.tsx` | Change `max-w-lg` to `max-w-2xl` |
| `src/components/emergency/SpiralInterruptionModal.tsx` | Standardize height and overflow |
| `src/components/emergency/CalmNowModal.tsx` | Align with new standards |

## Visual Comparison

```text
BEFORE:                           AFTER:
┌────────────────────────────┐   ┌──────────────────────────────┐
│ Inconsistent widths        │   │ Standardized 3-tier system   │
│ Random padding values      │   │ Consistent p-4 sm:p-6        │
│ Some overflow issues       │   │ max-h-[90vh] + overflow      │
│ Mixed border radius        │   │ rounded-xl everywhere        │
│ Touch screen edges         │   │ 1rem margin on mobile        │
└────────────────────────────┘   └──────────────────────────────┘
```

## Testing Considerations

After implementation, verify:
1. All dialogs respect viewport height on mobile
2. Content scrolls within dialog, not the page
3. Close buttons are accessible and visible
4. Forms remain usable with keyboard
5. No content is cut off at any breakpoint

## Accessibility Notes

- Maintain existing ARIA attributes
- Ensure focus trap works correctly
- Keep `DialogTitle` and `DialogDescription` for screen readers
- Test with VoiceOver/NVDA after changes

