
## Fix: ScheduleVideoModal time picker → full 24-hour, any minute

**File:** `src/components/communication/ScheduleVideoModal.tsx`

**Current problem (lines ~43–47):**
```ts
const timeOptions = [];
for (let hour = 8; hour <= 20; hour++) {
  for (const min of ['00', '30']) {
    const hourStr = hour.toString().padStart(2, '0');
    timeOptions.push(`${hourStr}:${min}`);
  }
}
```
This produces 08:00–20:30 in 30-minute steps only — 26 options total.

**Fix:** Replace with two separate selectors (hour + minute), matching the `ProposeSessionDialog` pattern already in place:

- **Hour select**: 12 AM, 1 AM … 11 AM, 12 PM, 1 PM … 11 PM (full 24-hour cycle)
- **Minute select**: 00–59 (all 60 minutes)
- State changes: replace single `time` string state with `hour` + `minute` separate states
- When building `scheduledFor`, combine them: `scheduledFor.setHours(parseInt(hour), parseInt(minute), 0, 0)`
- The existing future-time validation stays intact

**Only file changed:** `src/components/communication/ScheduleVideoModal.tsx`
