

## Fix: Center Breathing Exercise Vertically

The breathing circle sits at the top because `RegulatePhase`'s root `div` has `justify-center` but no height — it just wraps its content. The parent modal container (`flex-1 min-h-0`) provides available height, but the child doesn't stretch to fill it.

### Change

**File: `src/components/emergency/spiral-v2/RegulatePhase.tsx`** (line 87)

Change the root div class from:
```
flex flex-col items-center justify-center px-6 pb-8
```
to:
```
flex flex-col items-center justify-center px-6 pb-8 flex-1 min-h-full
```

This makes the component stretch to fill the modal's scrollable area, allowing `justify-center` to actually center the breathing circle vertically in the viewport.

One file, one line change.

