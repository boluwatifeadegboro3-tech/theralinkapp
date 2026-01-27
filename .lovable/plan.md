

# Reduce Disclaimer Size and Timer

## Overview

Adjust the DisclaimerBanner component to be more compact and reduce the dismissal timer from 15 seconds to 3 seconds.

## Current State

Looking at `src/components/DisclaimerBanner.tsx`:
- **Timer**: Starts at 15 seconds (`useState(15)`)
- **Padding**: `px-4 py-3` (generous padding)
- **Text size**: `text-sm` (14px)
- **Icon size**: `h-5 w-5` (20px)

## Changes

### 1. Reduce Timer (15s → 3s)

Update the initial state:
```typescript
// Before
const [secondsRemaining, setSecondsRemaining] = useState(15);

// After  
const [secondsRemaining, setSecondsRemaining] = useState(3);
```

### 2. Reduce Size

| Element | Current | New |
|---------|---------|-----|
| Container padding | `px-4 py-3` | `px-3 py-2` |
| Text size | `text-sm` | `text-xs` |
| Info icon | `h-5 w-5` | `h-4 w-4` |
| Close button | `h-8 w-8` | `h-6 w-6` |

## File to Modify

| File | Changes |
|------|---------|
| `src/components/DisclaimerBanner.tsx` | Reduce timer to 3s, reduce padding, reduce text and icon sizes |

## Visual Comparison

```text
BEFORE (larger, 15s timer):
┌──────────────────────────────────────────────────────────────────┐
│ (i) THERALINK provides structured self-help tools and       [14]│
│     moderated peer support. It is not a medical service...      │
└──────────────────────────────────────────────────────────────────┘

AFTER (compact, 3s timer):
┌────────────────────────────────────────────────────────────────┐
│ (i) THERALINK provides structured self-help tools...       [3] │
└────────────────────────────────────────────────────────────────┘
```

## Implementation Notes

- The 3-second timer provides enough time to acknowledge the disclaimer while reducing friction
- Smaller sizing keeps the important safety message visible without dominating the viewport
- The disclaimer remains fully readable but takes up less vertical space

