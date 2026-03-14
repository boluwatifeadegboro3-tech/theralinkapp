
## Overview

Three distinct features to build:

1. **30-minute pre-session push notification** — a new edge function that fires 30 min before each circle's `start_time`, replacing the existing day-of reminder with a more timely one
2. **Verification pass** — visual audit of rotating banner, My Circles, and Trauma track in the live preview
3. **Trauma-sensitive check-in variant** — detect `triggered`, `flashback`, or `dissociated` tags and swap in softer language, a grounding step, and a trauma-aware post-completion screen

---

### Task 1 — 30-Minute Pre-Session Push Notification

**The problem with the existing `send-circle-session-reminder`:**  
It runs once daily (morning), reminding members whose circle meets *that day*. It doesn't fire 30 minutes before the actual session time.

**New edge function:** `supabase/functions/send-circle-session-prestart/index.ts`

Logic:
1. Get the current UTC time and compute a 30-minute window: `now + 28 min → now + 32 min` (±2 min tolerance for cron jitter)
2. Query `circles` where `start_time` falls in that 4-minute window and `day_of_week` matches today
3. For each matching circle, get active `circle_members`, skip those with `last_prestart_reminder` updated within the last 23 hours (dedup guard)
4. Fetch `push_subscriptions` for eligible member `user_id`s
5. Send a push: `"🟢 Session starting in 30 minutes — [Circle Title]"` with deep link to `/circles`
6. Update `last_prestart_reminder` on those `circle_members` rows

**DB migration needed:** Add `last_prestart_reminder timestamptz` column to `circle_members`.

**pg_cron schedule:** Run every minute via a SQL insert (not via migration tool since it contains the anon key).

**Dedup guard reasoning:** The cron runs every minute but the window is ±2 min. A `last_prestart_reminder` within 23h ensures one push per session per member without time-zone drift issues.

---

### Task 2 — Verification (read-only, no code)

Using the browser/console tools to confirm:
- Rotating banner cycles between Premium, AI Support, and Referral banners every 6 seconds on the dashboard
- Circles page shows the `MyCirclesSection` block at the top for a user who has joined a circle
- Tracks page (`/tracks`) lists the Trauma & Grounding track seeded in the last migration

If any issue is found, targeted fixes will be applied.

---

### Task 3 — Trauma-Sensitive Check-In Variant

**Detection:** After the tags step, check if `feelingTags` includes any of: `triggered`, `flashback`, `dissociated`. This is already partially handled in `handleSubmit` (line 248), but the *flow itself* doesn't adapt.

**Changes to `src/pages/CheckIn.tsx`:**

1. **Add trauma tags to `FEELING_OPTIONS`** — add 3 new tags: `triggered` (⚡), `flashback` (🌊), `dissociated` (🫧). These appear in the tags grid alongside existing options.

2. **Trauma-aware `getTheraPrompt()`** — when `feelingTags` contains a trauma tag, the `reflect` step prompt changes from generic day-of-week questions to:
   > "You're safe here. You don't have to explain anything. Would you like to write a little, or just let yourself breathe?"

3. **Add a grounding interstitial step** — insert a new `'ground'` step between `tags` and `reflect` that only renders when trauma tags are selected. It shows:
   - A calm heading: "Let's take a moment before we continue."
   - A short 5-4-3-2-1 grounding prompt (5 things you can see, 4 you can touch…)
   - A "I'm ready to continue" button
   - This step is skipped entirely (via logic in `next()`) if no trauma tags are selected

4. **Trauma-aware `ReflectStep` placeholder text** — when trauma tags present, the textarea placeholder becomes: `"Write what feels right, or leave this blank — you've already shown up."` instead of the default.

5. **Trauma-aware completion screen** — after submit, if trauma tags were present:
   - Heading: "That took courage. Well done." (instead of "Check-in complete ✨")
   - Sub-text: "You checked in while carrying something heavy. That matters."
   - Show a prominent card linking to the Trauma & Grounding track
   - Show the Thera chat link with copy: "Talk to Thera — no pressure, just support"

**Updated STEPS constant:**  
```text
const STEPS = ['mood', 'stress', 'tags', 'ground', 'reflect'] as const;
```
Where `ground` is skipped via the `next()` function when no trauma tags exist.

**`PostCheckinSuggestion.tsx`** — add a trauma branch: if `feelingTags` includes `triggered`, `flashback`, or `dissociated`, push a Trauma & Grounding track card at the top of suggestions with a gentle intro copy.

---

### Files to create/edit

| File | Change |
|---|---|
| `supabase/functions/send-circle-session-prestart/index.ts` | **Create** 30-min pre-session push function |
| DB migration | Add `last_prestart_reminder` column to `circle_members` |
| `src/pages/CheckIn.tsx` | Add trauma tags, grounding step, soft language, trauma completion screen |
| `src/components/checkin/PostCheckinSuggestion.tsx` | Add trauma-tag branch pointing to Trauma & Grounding track |
| pg_cron SQL (insert tool) | Schedule `send-circle-session-prestart` to run every minute |
