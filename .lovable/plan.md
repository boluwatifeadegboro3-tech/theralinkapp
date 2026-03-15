
## Two fixes needed

### Fix 1 — Time picker shows only 09:00–13:00 in 30-min steps

The image is from `SessionSlotPicker.tsx` (used by the `ScheduleVideoModal` / session scheduling flow), **not** `ProposeSessionDialog.tsx`. That component independently builds a 30-minute slot list capped somewhere around 09:00–20:30. It needs the same treatment: all 24 hours in 12-hour AM/PM format + all 60 minutes.

**File:** `src/components/therapist/SessionSlotPicker.tsx`

Currently it likely generates slots like `['09:00', '09:30', '10:00'… '20:30']` as a combined time string. Will replace with two separate selects (hour + minute) matching the `ProposeSessionDialog` pattern, covering the full 24-hour range.

---

### Fix 2 — Currency should be chosen by the therapist, not hardcoded

**Current state:**
- `TherapistApplicationForm.tsx` line 470: hardcoded `$` prefix on input
- `TherapistCard.tsx` line 94: hardcoded `£` before the rate
- `TherapistProfilePage.tsx` line 179: hardcoded `£` before the rate
- `TherapistApplicationsTab.tsx` line 241: hardcoded `$` before the rate in admin view
- No `therapist_currency` column exists on profiles

**Changes:**

1. **DB migration** — add `therapist_currency varchar(10) default 'GBP'` to the `profiles` table. Also add `currency` column to `therapist_applications` table.

2. **`TherapistApplicationForm.tsx`** — step 4 "Profile Details": add a currency selector dropdown (GBP £, USD $, EUR €, CAD $, AUD $, CHF Fr, SEK kr, NOK kr, DKK kr) before the rate input. Store `currency` in the application row.

3. **`TherapistApplicationsTab.tsx`** — when admin approves, copy `currency` to `therapist_currency` on profiles.

4. **`TherapistCard.tsx`** — accept `therapist_currency` in the interface; render the symbol from a lookup map instead of hardcoded `£`.

5. **`TherapistProfilePage.tsx`** — same: show currency symbol from `therapist_currency`.

6. **`useTherapistMarketplace.ts`** — add `therapist_currency` to the select query and `TherapistData` interface.

7. **`TherapistProfile.tsx`** (marketplace modal) — same update.

**Currency symbol map (shared util):**
```ts
export const CURRENCY_SYMBOLS: Record<string, string> = {
  GBP: '£', USD: '$', EUR: '€', CAD: 'CA$', AUD: 'A$',
  CHF: 'Fr', SEK: 'kr', NOK: 'kr', DKK: 'kr',
};
```

---

### Files to edit

| File | Change |
|---|---|
| DB migration | Add `therapist_currency` to `profiles`, `currency` to `therapist_applications` |
| `src/components/therapist/SessionSlotPicker.tsx` | Replace 30-min slot list with full 24-hour AM/PM hour + full 60-min selectors |
| `src/components/therapist/TherapistApplicationForm.tsx` | Add currency dropdown in step 4, submit currency with application |
| `src/components/admin/TherapistApplicationsTab.tsx` | Copy `currency` → `therapist_currency` on approval |
| `src/components/marketplace/TherapistCard.tsx` | Use `therapist_currency` lookup instead of hardcoded `£` |
| `src/components/marketplace/TherapistProfile.tsx` | Same currency lookup |
| `src/pages/TherapistProfilePage.tsx` | Same currency lookup |
| `src/hooks/useTherapistMarketplace.ts` | Add `therapist_currency` to query + interface |
| `src/lib/currencyUtils.ts` | **Create** — shared `CURRENCY_SYMBOLS` map + `formatRate()` helper |
