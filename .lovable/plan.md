## Three connected updates

### 1. Today's Focus — directive, three-part (Right now / Later today / Tonight)

Rewrite the top-of-dashboard "Today's Focus" so it stops offering choice and never shows a list of options. It already has the shape of a 3-step path (`Right now`, `Later today`, `Tonight`) in `YourPathTodayCard.tsx` → `PathStage`, but the copy currently reads like suggestions and steps are derived locally from `buildTodaysPath`.

Changes:
- Replace the local `buildTodaysPath` call inside `PathStage` with a single AI-generated focus loaded from a new hook `useTodaysDailyFocus()` (replaces `useDailyFocus`).
- Each focus = `{ theme, opening_line, steps: [Right now, Later today, Tonight] }` where every `step` has:
  - `instruction`: a direct, gentle imperative ("Take four slow breaths before you open anything else today.")
  - `tool`: one of `moment | journal | reflect | thera_ai | none`
  - `route`: deep link the row taps into (e.g. `/moments/ground`, `/journal?compose=1`, `/reflect`, `/thera`)
- Tapping a step navigates directly to that tool. No "or you could try…". No option lists anywhere.
- Copy rules sent to the model: imperative, specific, doable within the time band, never use "you might", "consider", "could try".

### 2. Per-calendar-day cache, fresh focus at local midnight

- Use the user's **local** date string (`YYYY-MM-DD` derived from `new Date()` on the client) as the cache key, not UTC.
- The client passes `local_date` and `tz_offset_minutes` to the edge function.
- The edge function `generate-todays-focus`:
  - Reads `daily_focus` for `(user_id, focus_date=local_date)`.
  - If a row exists, returns it unchanged (never regenerate mid-day).
  - If no row exists, generates a new one and inserts it.
- Drop the `time_band` split — a day has **one** focus with three time-banded steps inside it.
- Migration: add a unique index on `(user_id, focus_date)` (the per-band index gets replaced).

### 3. Anti-repetition — different each day, still anchored to life_context

- Before generation, fetch the last 7 `daily_focus` rows for the user (`theme`, `opening_line`, the step `tool` list, and each step `instruction`).
- Pass the last 3 as `recent_focuses` to the model with the rule:
  - Pick a **different primary theme** than the last 3 days.
  - Do not repeat the **same trio of step tools** from yesterday.
  - Do not reuse any **opening-line variant** from the last 3 days.
  - Do not reuse any specific **instruction** from the last 7 days.
- Hard constraint kept in the system prompt: every focus must be grounded in the user's `life_experiences` + `custom_focus_areas` + `onboarding_goals`. Diversity is in *how* Theralink addresses what they're carrying, never in what it addresses.
- If the user has < 3 stored focuses, skip diversity rules (free generation).
- Server-side safety net: if the generated focus violates a rule (e.g. theme matches yesterday), retry once with a stricter prompt; if still violating, accept and store.

### 4. Remove the Quick Check-in card (second screenshot)

The "Quick check in — How are you feeling right now?" mini-slider is `CheckinStage` inside `YourPathTodayCard.tsx`. The user does not want it on the dashboard.

- Delete `CheckinStage` and the `checkin` stage from `YourPathTodayCard`.
- New derived stage:
  - `life_context` if the user has no focus areas (kept).
  - `path` otherwise — straight to Today's Focus, regardless of whether they checked in today.
- The dedicated `/check-in` page stays intact and reachable from elsewhere; we just stop forcing it on the home card.

### 5. Replace the orphan `Loading…` screen (first screenshot)

The bare cream "Loading…" text comes from `Landing.tsx` (and a dozen other pages) using `<div className="animate-pulse text-muted-foreground">Loading...</div>`. Replace these with the branded `SplashScreen` component already built for the app loader so the unified Theralink wordmark loader is the only thing the user ever sees.

Files touched: `Landing.tsx`, `Tracks.tsx`, `Reflections.tsx`, `Moderator.tsx`, `Admin.tsx`, `Circles.tsx`, `StabilitySprint.tsx`, `TherapistClient.tsx`, `Therapist.tsx`, `EnterpriseSetup.tsx`, `VerificationStatus.tsx`, `TherapistFeatureGate.tsx`, `CircleMemberships.tsx`. Button-level "Loading…" strings inside checkout buttons stay (they're inline labels, not full-screen loaders).

---

### Technical details

**Database migration**
- Add columns to `daily_focus`: `theme TEXT`, `opening_line TEXT`, `steps JSONB` (array of `{when, instruction, tool, route}`).
- Drop the per-band unique index; add `UNIQUE (user_id, focus_date)`.
- Keep RLS as-is.

**Edge function `generate-todays-focus`**
- Accepts `{ local_date, tz_offset_minutes }`.
- Loads user's `life_experiences`, `custom_focus_areas`, `onboarding_goals`, last 14 days of `check_ins` (for tone signal only), last 7 `daily_focus` rows.
- Calls Lovable AI Gateway (`google/gemini-3-flash-preview`) with the AI SDK `Output.object` schema for the focus shape.
- Returns and persists the row.

**Hook**
- New `useTodaysDailyFocus()` replaces `useDailyFocus`. Reads cached row for today; if absent, invokes the edge function once. Never refreshes mid-day except on focus-area change (force regenerate that one day).

**UI**
- `PathStage` in `YourPathTodayCard` consumes the new shape directly; uses Theralink logo (already present); rows show `Right now / Later today / Tonight` + the instruction text; tapping navigates to `route`.

### Out of scope
- The dedicated `/check-in` page, Reflections page, Thera AI, Moments — all unchanged except for being valid deep-link targets.
- No changes to the splash/initial loader behaviour (already shipped) other than reusing it for in-app full-screen loaders.
