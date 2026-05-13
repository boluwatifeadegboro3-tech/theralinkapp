## Plan: Append new modules to 3 existing tracks

Add the 24 new long-form modules supplied by the user as additional modules on top of each track's existing 8 lessons. No existing content is touched.

### Target tracks (confirmed in DB)

- **Anxiety Basics** — `22222222-2222-2222-2222-222222222222` (currently 8 modules, max order_index 8)
- **Low Mood & Depression: Rebuilding Momentum** — `ab839867-0eb7-4a27-91d8-446cb161ea1c` (8, 8)
- **Emotional Regulation** — `11111111-1111-1111-1111-111111111111` (8, 8)

After this change each track will have **16 modules**.

### How each new module maps to the `modules` table

For every one of the 24 new modules:

- `title` — the module's headline (e.g. "What's actually happening in your body")
- `content_text` — the full prose body (everything except the "A small practice" block)
- `minimum_viable_action` — the text from the "**A small practice**" section when the module has one; otherwise NULL
- `low_energy_option` — NULL
- `exercise_text` — NULL
- `order_index` — 9…16 within each track, preserving the order given in the user's message
- `status` — `'published'` (visible immediately)
- `time_anchor` — `'anytime'`
- `supports_silent_mode` — `true`

This matches how `ModuleView` / `ModuleContent` already render legacy-format modules: the prose appears under "Why this happens" and the practice appears under "What to do" / "Today's action".

### Execution

A single `INSERT INTO public.modules (...)` statement with 24 value rows, run via the data-insert tool. No schema changes, no code changes, no i18n changes — the Tracks list, detail view, and module reader pick the new rows up automatically.

### Out of scope

- No edits to existing modules in these 3 tracks
- No changes to companion-derived tracks
- No new translations (English only, like the existing module bodies)
- No recommendations / curriculum-rule changes (memory says 7–10 lessons per track; appending makes these 16 — flagging in case you'd rather split into a "Part 2" track instead, but not changing it without your sign-off)
