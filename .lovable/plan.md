## The Six Moments — six fully distinct screens

Replace the current behaviour where every Moment tile dumps the user into `/emergency-calm`. Build six standalone routes under `/moments/*`, each with its own palette, layout, primary tool, motion, and voice — exactly per the attached `theralink-six-moments.html` reference.

### Routes & file layout

```text
src/pages/moments/
  Spiralling.tsx     -> /moments/spiralling   (4-7-8 breath)
  Overwhelmed.tsx    -> /moments/overwhelmed  (worry list)
  Ground.tsx         -> /moments/ground       (5-4-3-2-1 senses)
  FarAway.tsx        -> /moments/faraway      (3 anchor cards)
  Anger.tsx          -> /moments/anger        (3 tool cards, movement primary)
  Grief.tsx          -> /moments/grief        (candle companion)

src/components/moments/
  MomentChrome.tsx   (× close, "Moment" centre label, bottom crisis link, optional reflection footer)
  MomentReflection.tsx ("How are you now?" — better / same / worse, skippable, writes to user_tool_entries)
```

Wire all six into `src/App.tsx` as lazy routes. Update `src/components/dashboard/MomentsGrid.tsx` so each tile routes to its own `/moments/*` URL instead of `/emergency-calm`, `/tools`, or `/sit`. Keep the focus-area adaptive ordering.

### Shared chrome (MomentChrome)

- **Top-left** × close button → `navigate('/dashboard')`.
- **Top-centre** small caps label `MOMENT`.
- **Bottom** soft link `In crisis — get help now` → `/get-help`.
- Optional **reflection footer** rendered after the primary tool completes: italic Cormorant "How are you now?" with three pill taps (better / same / worse). Skippable. Logs to `user_tool_entries` with `tool_id = 'moment_<id>'` and `mood_after`.
- No notifications, badges, streaks, or gamification anywhere.

### Type & font registration

- Add a one-time Google Fonts `<link>` in `index.html` for `Cormorant Garamond` (400/500/600 + italic), `Outfit` (300/400/500/600), `DM Mono` (400/500).
- Extend `tailwind.config.ts` font families: `serif: 'Cormorant Garamond'`, `sans: 'Outfit'`, `mono: 'DM Mono'` scoped via `font-serif`, `font-sans`, `font-mono` utilities — applied locally inside `/moments/*` only so the rest of the app is untouched.
- Local CSS vars per screen (no global theme change). Each Moment file declares its own palette inline via a wrapping `<div style={{ ... }}>` using the reference hex values.

### Per-screen specs (brief — full copy/colors mirror the HTML)

**1. Spiralling — `/moments/spiralling`**
- Background: `linear-gradient(180deg,#1e3a2f,#2d5142,#1e3a2f)`. Cream text.
- Title (italic Cormorant): "Let's slow this down together".
- Centre: 4-7-8 breath circle. Real-time animation driven by `requestAnimationFrame` + state machine (4s inhale → 7s hold → 8s exhale = 19s round). Circle scales 0.7 → 1.15 → 1.15 → 0.7. Two concentric rings echo with 600ms / 1200ms delay using CSS `transform` + `opacity` (iOS Safari safe — no `backdrop-filter` dependency).
- Inside circle: phase + DM Mono count: `breathe in / 4`, `hold / 7`, `breathe out / 8`.
- Below: `round 2 of 4` faint. Default 4 rounds; tap circle to extend +4.
- Bottom pills: "Try grounding instead" → `/moments/ground`, "Talk to Thera" → `/thera`.
- Then reflection footer.

**2. Overwhelmed — `/moments/overwhelmed`**
- Background: `#f7f4ef` cream, ink text.
- Header: "Put some _things_ down here". Sub: "you don't have to carry all of it right now."
- Italic sage prompt: "What's been heaviest today?"
- Vertical list of single-line inputs styled as cards (sage bullet + input). State-managed array, "Add another…" dashed placeholder appends a row.
- Bottom: forest button "Pick one to look at →" (navigates to `/journal/new?prompt=<picked>`), text link "Or just leave it here and be done" → returns to dashboard. Listing alone is the medicine; nothing is required.
- Persists list to `captured_moments` with `kind = 'overwhelm_list'` so it surfaces in Memory.

**3. Ground — `/moments/ground`**
- Background: `linear-gradient(180deg,#e8d8c4,#d4b87a)` + soft radial glow top.
- Header: "Come back to your _body_". Sub: "5 — 4 — 3 — 2 — 1. slow as you need."
- Stack of 5 cards. Active card cream with shadow + hint ("name them out loud if you can"). Inactive cards muted. Completed cards fade + strikethrough numeral.
- Large rust Cormorant numeral left, sense name right.
- Tap active card to advance.
- Bottom pills: "Cold water" → `/tools?focus=cold_water`, "Talk to Thera" → `/thera`.

**4. Far Away — `/moments/faraway`**
- Background: `linear-gradient(180deg,#6b5f7a,#c9c0d4)` + soft glow top.
- Header (italic): "Let's find your way back, slowly". Sub: "no rush. you're here. one anchor at a time."
- Three glass-effect cards (`bg-white/15 backdrop-blur-md` with `-webkit-backdrop-filter` fallback for iOS).
  - Anchor 01: "Name where you are." + input `I am in…`
  - Anchor 02: "Find a strong sensation." + descriptor "Cold water. Strong taste. Press your feet into the floor."
  - Anchor 03: "One sentence that's true right now." + input `I am here. This is now.`
- Plain-language only — never the word "dissociation".
- Bottom: "Slow body scan" → `/tools?focus=body_scan`, "Talk to Thera" → `/thera`.

**5. Anger — `/moments/anger`**
- Background: `linear-gradient(180deg,#c4623a,#a85a3e)` + inline SVG noise overlay (40% opacity, `mix-blend-mode: overlay`).
- Header: "Anger is **information**. Let's move it." Sub: "you don't have to be calm. you have to be safe."
- Italic Cormorant validation: "Something crossed a line. Your body is telling you it mattered."
- Three stacked cards:
  - PRIMARY (cream bg, terracotta text, big shadow): "Move it through your body — 90 seconds. fists, breath, motion." → tap = inline 90s DM Mono countdown timer with motion prompts.
  - "Write what you can't say — private. nobody sees this." → in-page `<textarea>`, never persisted (`localStorage` ephemeral, cleared on close).
  - "What's underneath? — after the heat. hurt, fear, helplessness." → reveals reflective prompt panel.
- Movement is default; insight only after.
- Bottom: "Talk to Thera", "I just need space" (close to dashboard).
- Copy must never tell the user to calm down — enforced by code review of strings.

**6. Grief — `/moments/grief`**
- Background: `linear-gradient(180deg,#f7f4ef,#d8e2dc)` + gold radial glow upper-right.
- **Candle component** top-right: 3×22px pale candle body, 9×14px flame above with radial gold→rust gradient. Pure CSS keyframe `flicker 2.8s infinite` animating `transform: scaleY() translateX()` + `opacity` + `filter: blur()`. Only moving element. iOS Safari safe (no JS, no `backdrop-filter`).
- Header (italic): "Grief comes in waves, not stages". Sub: "today might be heavier, or lighter, or strange. all of it is allowed."
- Witness line (italic): "You don't have to do anything here. But if you want, there are three small things waiting."
- Three soft white cards: Be with a memory / Write something to them / Breathe through this wave (links to inline 90s breath sub-view).
- Single full-width sage button "Talk to Thera" at bottom.
- User can sit on this screen and do nothing — the candle is the experience.

### Data & persistence

- Reflection answers + Overwhelmed lists write to existing `user_tool_entries` and `captured_moments` tables. **No new migrations.**
- Anger "Write what you can't say" intentionally never leaves the device.

### iOS Safari verification

Test in iOS Safari live preview after build:
1. **Breath circle** — confirm `transform: scale()` runs smoothly at 60fps, no layout jank from concentric rings, count text re-renders cleanly without flicker.
2. **Candle flicker** — confirm CSS keyframes animate (some `filter` properties stutter on older iOS; fall back to `opacity + scaleY` only if needed).
3. **Glass cards on Far Away** — confirm `-webkit-backdrop-filter` renders; if not supported, fall back to translucent solid.
4. **× close** — returns to `/dashboard` from each route, no history pollution.

### How to test (walkthrough you'll get after build)

For each route, I'll give you a one-line preview-deep-link and the specific thing to look at (breath sync, candle flicker, list persistence, etc.).

### Out of scope (explicitly)

- No changes to `/emergency-calm`, `/sit`, `/tools`, or `/thera` — those stay as deeper destinations.
- No new database migrations.
- No global font/theme swap — Moment fonts are scoped locally so the rest of TheraLink's clinical minimal system is untouched.
