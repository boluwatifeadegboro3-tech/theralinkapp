
## Bug fix + header update

### The crash
Line 55 in `PreSignupQuestionnaire.tsx`:
```ts
const hasCrisisOption = (responses.intentReasons || []).some((val) => { ... });
```
Q1 (`intent`) is `multiSelect: false`, so clicking an option sets `responses.intentReasons` to a plain **string** like `"therapist"`. Then `.some()` is called on a string → crash.

**Fix:** Convert to array before calling `.some()`:
```ts
const intentArray = Array.isArray(responses.intentReasons)
  ? responses.intentReasons
  : responses.intentReasons ? [responses.intentReasons] : [];
const hasCrisisOption = intentArray.some((val) => { ... });
```
Since `SIGNUP_CRISIS_KEYWORDS` is an empty array and no options have `isCrisisSignal: true`, the banner can never show anyway — so the simplest fix is to just remove the entire crisis `useEffect` and the crisis banner JSX entirely. They serve no purpose in the current config.

### Header change
Remove the `"Tell us about yourself"` text span. Replace with a centred large bold logo only.

Current header:
```tsx
<div className="flex items-center gap-2">
  <TheralinkLogo size="sm" />
  <span className="text-lg font-semibold text-foreground">Tell us about yourself</span>
</div>
```

New header — logo centred, large, no text:
```tsx
<div className="flex-1 flex justify-center">
  <TheralinkLogo size="lg" />
</div>
```
Check `TheralinkLogo` for available sizes and if "lg" renders large enough.

### Files to change
- `src/components/onboarding/PreSignupQuestionnaire.tsx`
  1. Remove the crisis `useEffect` (lines 52–62) — eliminates the crash entirely
  2. Remove the `showCrisisBanner` state and `AlertTriangle`/`PhoneCall`/`Shield` icon imports since they're no longer used
  3. Update header: remove text, centre logo, use larger size
  4. Remove the bottom crisis safety note block (lines 303–317) — not relevant for therapist/client audience
  5. Remove `onGetHelp` prop usage (keep prop for now to avoid breaking `PreAuthQuestionnaire.tsx` which passes it)
