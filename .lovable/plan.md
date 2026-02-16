
# Fix: Scrolling in "I'm Spiraling" + Subscription Auto-Charging

## Subscription Auto-Charging

The subscription is **already set up to charge automatically**. The `create-checkout` edge function uses `mode: "subscription"` with Stripe, which means:
- Monthly subscribers (GBP 7.99/month) are charged automatically every month
- Annual subscribers (GBP 63.99/year) are charged automatically every year

Stripe handles all recurring billing automatically. No changes needed here.

## Scrolling Fix

**Root cause**: The Radix Dialog base component uses `grid` display and `overflow-y-auto` in its default styles. The `SpiralSessionModal` overrides with `overflow-hidden`, but the combination of `grid` layout + `h-full` on the inner wrapper + the `fixed` positioning of the dialog creates a situation where the `flex-1 min-h-0` child cannot properly calculate overflow on mobile.

**The fix** requires two changes:

### 1. Override `grid` to `flex` on DialogContent (SpiralSessionModal.tsx, line 266)

The base DialogContent uses `grid` layout. Adding `flex flex-col` to the DialogContent className forces a flex column layout, which makes the `h-full` inner wrapper and its `flex-1 min-h-0` child resolve heights correctly.

Change line 266 from:
```
className="max-w-md w-[calc(100%-2rem)] sm:w-full h-[85vh] max-h-[700px] p-0 gap-0 overflow-hidden bg-background [&>button]:hidden"
```
to:
```
className="max-w-md w-[calc(100%-2rem)] sm:w-full h-[85vh] max-h-[700px] p-0 gap-0 overflow-hidden bg-background [&>button]:hidden flex flex-col"
```

### 2. Add `-webkit-overflow-scrolling: touch` for iOS scroll momentum (SpiralSessionModal.tsx, line 297)

Add the `[&]:overscroll-behavior-contain` and the webkit touch scrolling class to the scroll container:

Change line 297 from:
```
<div className={`flex-1 min-h-0 ${phase === 'ai-analysis' ? 'overflow-hidden flex flex-col' : 'overflow-y-auto pb-8'}`}>
```
to:
```
<div className={`flex-1 min-h-0 ${phase === 'ai-analysis' ? 'overflow-hidden flex flex-col' : 'overflow-y-auto pb-8 overscroll-contain'}`} style={phase !== 'ai-analysis' ? { WebkitOverflowScrolling: 'touch' } : undefined}>
```

### 3. Ensure AIAnalysisPhase messages container also has touch scrolling (AIAnalysisPhase.tsx, line 173)

Add the same touch scrolling enhancement to the AI chat messages area:

```
<div className="flex-1 overflow-y-auto px-6 min-h-0 overscroll-contain" style={{ WebkitOverflowScrolling: 'touch' }}>
```

## Summary

| File | Change |
|------|--------|
| `SpiralSessionModal.tsx` line 266 | Add `flex flex-col` to override grid layout |
| `SpiralSessionModal.tsx` line 297 | Add `overscroll-contain` + webkit touch scrolling |
| `AIAnalysisPhase.tsx` line 173 | Add `overscroll-contain` + webkit touch scrolling |
