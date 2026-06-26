## Three fixes for Your Path Today + white-flash + branded loading screen

### 1. Your Path Today — copy & logic fixes (`src/lib/yourPathLibrary.ts` + `src/components/dashboard/YourPathTodayCard.tsx`)

**A. Memory line — pull user answers, not prompt questions**

The Evening Ritual writes `reflection_text` as `Question\nAnswer\n\nQuestion\nAnswer…`, so the current code shows the questions. Fix in `YourPathTodayCard.tsx` (PathStage `useMemo`):

- Parse each `reflection_text`:
  - Split on `\n\n` blocks, then within each block keep only lines that are **not** the known prompt titles and **don't end in `?`**.
  - Strip leading labels like `Your thoughts:`.
- Collapse whitespace, trim to the first sentence (~110 chars).
- Require the cleaned snippet to have **>5 words** to qualify.
- If nothing qualifies in the last 7 days → pass `memorySnippets: []` and `buildMemoryLine` returns `undefined` (already does). Card hides the line entirely (already does — verify in render).

Update `buildMemoryLine` to also defensively reject any snippet ending in `?` or containing `—` separating prompt fragments.

**B. Grammar in the "why" line**

Replace `buildWhy` so it never combines a noun + adjective. New shape:

`Because <subject-clause>, today's plan <tail>.`

- `subject-clause` driven by primary life context only (no tag append that creates "carrying stress and tired"):
  - stress → `stress has been part of your week`
  - burnout → `you've been running on empty`
  - tired/low tags → `you've been feeling tired lately`
  - grief → `grief doesn't follow a schedule`
  - anxiety → `anxiety has been loud this week`
  - breakup → `a breakup is still close`
  - relationship → `a heavy relationship has been on your mind`
  - work → `work has been pressing`
  - loneliness → `loneliness has been close this week`
  - sleep → `sleep has been broken`
  - family → `family strain has been with you`
  - parenting → `you've been holding a lot as a parent`
  - change → `you're in a season of change`
  - self_worth → `you've been hard on yourself`
  - none → `today has its own weight`
- `tail` keyed by mood bucket (existing mapping is fine: lowering the load / keeping things small / making space before you react / staying gentle / keeping your rhythm steady).
- Drop the `summariseTags`-appended noun phrase entirely from the why line (we still use tags for bucket detection).

**C. Specific, actionable steps**

Rewrite every entry in `STEP_POOL` and `GENERIC_POOL` so each step is `Verb-led concrete action — one-line why`. Examples to apply across all 13 contexts:

- anxiety: `Two minutes of slow breathing — Breathing is the fastest way to tell your body it's safe.`, `Cold water on your wrists — A quick body reset when things feel tight.`, `Write the worry on one line — Putting it down shrinks it.`, `5-4-3-2-1 grounding — Senses pull you out of the spiral.`, `A 10-minute screens-off wind down — A calmer body teaches a calmer mind.`
- stress: `Pick one priority for the day — The rest can wait.`, `Brain-dump everything in your head onto the page — No filter, no order.`, `Two minutes of box breathing — Body first, plan after.`, `Close the day with a 3-line wrap up — Mark the end on purpose.`
- burnout: `Choose one thing that actually matters today — Everything else is optional.`, `Name what's draining you most — Don't fix it yet.`, `Take a 10-minute walk away from screens — Your nervous system needs the gap.`, `Cancel one non-essential thing tonight — Permission to switch off.`
- (same treatment for breakup, grief, relationship, family, work, loneliness, sleep, parenting, change, self_worth, generic) — every `title` is a concrete verb-led action; every `sub` is the why in one line.

**D. Subtitle / theme by life context**

Replace `pickThemeFor` so the theme used as the card's italic subtitle is chosen by **primary life context first**, mood bucket second:

- burnout → `Today, less is enough.`
- grief → `Today, gentle is enough.`
- anxiety → `Today, one thing at a time.`
- stress → `Today, steady is the goal.`
- breakup → `Today, be gentle with yourself.`
- no life context → `Today, one small thing.`
- other contexts keep their existing themes.

### 2. White-flash fix (global cream background)

- `index.html`: add inline `<style>` in `<head>` setting `html, body, #root { background-color: #f7f4ef; min-height: 100%; }` so cream paints before CSS bundle loads. Add `style="background-color:#f7f4ef"` on `<body>` and `<div id="root">` as a belt-and-braces.
- `src/index.css`: extend the `body` block to explicitly set `background-color: #f7f4ef` and add a matching `html, #root` rule (matches existing `--background` token).
- Audit Suspense/lazy fallbacks: confirm the global suspense in `App.tsx` uses the cream-backed splash from §3 (not transparent / not white).
- Dark Moments screens: already use their own wrapper; no change needed — they paint their dark background in the same render frame.
- Global page transition: rely on existing `motion` fade where present; no router-level wrapper change (out of scope of the bug — flash comes from the initial paint, not the route swap).

### 3. Branded loading screen (replaces white flash on first load)

- `index.html`: inside `<body>`, before `<div id="root">`, add a `<div id="tl-splash">` containing:
  - Full-viewport cream background (`#f7f4ef`).
  - Centered `<img src="/theralink-logo-plain.png" alt="Theralink" />` styled to ~140px wide, forest-green tint via the asset itself.
  - Below: a single 6px sage-green dot using a CSS `@keyframes tl-pulse` (scale 1→1.15→1, 1.4s ease-in-out infinite).
  - Inline CSS for `#tl-splash` (fixed, inset 0, z 9999, flex center, opacity transition 400ms) and a `.tl-splash--out { opacity: 0; pointer-events: none; }` modifier.
  - Inline script that records `window.__tlSplashShownAt = Date.now()`.
- `src/main.tsx`: after `createRoot(...).render(...)`, schedule removal:
  - Wait until `requestIdleCallback` (fallback `setTimeout 0`) AND `Date.now() - __tlSplashShownAt >= 800` (min display).
  - Hard cap: a `setTimeout` at 3000ms triggers removal regardless.
  - Removal = add `tl-splash--out` class, then `el.remove()` after 450ms.
- The splash appears in the very first paint (no React needed), so the white flash on first load and full refresh is eliminated. It does NOT show on route transitions.

### Technical notes

- All changes are presentation/copy; no DB or RLS changes.
- Files touched:
  - `src/lib/yourPathLibrary.ts` (steps pool, themes, why builder, memory-line guard).
  - `src/components/dashboard/YourPathTodayCard.tsx` (snippet parser for `reflection_text`).
  - `src/index.css` (cream on html/body/#root).
  - `index.html` (inline splash + cream background).
  - `src/main.tsx` (splash removal with min 800ms / max 3000ms).

### Testing the memory line

1. Sign in as a client with no recent evening rituals → memory line should be absent.
2. Open `/ritual/evening`, answer "What landed today?" with something substantive like *"work was overwhelming and I felt invisible in the team meeting"*, save.
3. Return to the dashboard. The Your Path Today card should now show:
   `Last week you mentioned work was overwhelming and I felt invisible in the team meeting. Let's keep today simple.`
4. Repeat with a 3-word answer (`"It was fine"`) → memory line should NOT appear (fails the >5 word check).
5. Repeat with only a `?`-ending answer → memory line should NOT appear (defensive guard).
6. Age the ritual by editing `created_at` to >7 days → memory line should disappear.