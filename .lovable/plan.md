# Fix: "Not feeling like myself" auto-appearing in Carrying

## What's happening

When you pick only **Something else** (or any combination that resolves to zero preset chips) and continue, the Carrying row later shows tags you never selected — most often **"Not feeling like myself"**.

Root cause is in `src/hooks/useFocusAreas.ts`:

```ts
let flat = flattenItemIds(data?.life_experiences);
// legacy fallback: if life_experiences is empty but onboarding_goals exists
if (flat.length === 0 && Array.isArray(data?.onboarding_goals)) {
  flat = flattenItemIds(data.onboarding_goals);
}
```

If your saved `life_experiences` is empty (which happens when you only typed a custom "Something else"), the hook silently falls back to your old onboarding goals. Those legacy ids get mapped via `LEGACY_MAP` in `src/lib/lifeExperiences.ts` — e.g. `self_worth → not_feeling_like_myself`, `anxiety → mind_wont_switch_off` — and rendered as Carrying chips you never picked.

That same set also feeds `initiallySelected` in `CarryingStage`, which is why the corresponding preset chip (like Anxiety) can look pre-checked next time you open the card.

## The fix

Only fall back to `onboarding_goals` when the user has **never** interacted with the Carrying stage. Once they've saved once, respect their choice — even if the resulting `life_experiences` array is empty (because they only used "Something else").

### Change 1 — `src/hooks/useFocusAreas.ts`

- Also select `life_experiences_prompted_at` from `profiles`.
- Apply the `onboarding_goals` fallback only when BOTH `life_experiences_prompted_at` is null AND `custom_focus_areas` is empty. In other words: never override an explicit save.

### Change 2 — `src/components/dashboard/YourPathTodayCard.tsx` (`CarryingStage.initiallySelected`)

- Build `initiallySelected` strictly from chips whose `experienceId` matches `initialIds`, and only add `'other'` when `initialCustom` has entries. (This is already the logic — it just needs the upstream `ids` to stop being polluted by the fallback, which Change 1 handles.)

No other files change. No schema change. No new logic in the edge functions.

## How to verify

1. Open the dashboard, tap **Something else**, type a phrase, tap Continue.
2. Reload the dashboard — the Carrying row should show only your custom phrase, no "Not feeling like myself".
3. Re-open the Carrying editor — only the "Something else" chip should be pre-selected.
