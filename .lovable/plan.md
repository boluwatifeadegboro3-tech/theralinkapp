## Goal
Turn each of the 22 companions into its own dedicated guided track that appears in the Tracks section, so users can run them as a multi-step lesson with progress tracking instead of only as a read.

## Companions to convert (22)
1. A soft landing for an overstimulated day
2. When you're burnt out and can't tell anyone
3. Feeling flat is information, not failure
4. Anger you don't know what to do with
5. When a friendship fades quietly
6. It's allowed to still hurt (breakup)
7. A partner you're not sure about
8. Old family patterns, present body
9. When you're the one holding it all together (carer)
10. Grief comes in waves, not stages
11. A loss the world doesn't always see (pregnancy loss)
12. After the appointment (diagnosis)
13. Who am I now? (identity shift)
14. When nothing feels like it matters (meaning)
15. A pause between meetings (work burnout)
16. When money is tight and the body feels it
17. When old things start coming up again (trauma resurfacing)
18. A pause for a new parent
19. A hard parenting day doesn't mean a bad parent
20. A big decision you can't un-make
21. Settling into a new place

(plus the 22nd companion currently in `companions.ts`)

## What changes

### 1. Database — insert 22 new tracks + their modules
- For each companion in `src/data/companions.ts`, insert one row into `public.tracks`:
  - `name`: companion title
  - `description`: companion description
  - `icon`: a sensible Lucide name based on the parent track_slug (`heart`, `brain`, `users`, etc.)
  - `category_tags`: companion's existing `category_tags`
  - `track_outcome_statement`: the third (closing) section's body
- For each companion section, insert a row into `public.modules`:
  - `title`: section heading (or "Step N" if missing)
  - `content_text`: section body
  - `exercise_text`: a short reflection prompt derived from the section
  - `order_index`: 1..n
  - `status`: `'published'`
  - `time_anchor`: `'anytime'`
  - `supports_silent_mode`: true

These new tracks will surface automatically in `/tracks` (because `Tracks.tsx` already queries every published track + module) and remain side-by-side with the original 13 thematic tracks.

### 2. Wire companion → track
- Add a `track_id` field on each companion in `src/data/companions.ts` (alongside its existing `track_slug` parent).
- In `src/pages/CompanionLesson.tsx` and the `Companions` cards, add an "Open as guided track" CTA that deep-links to `/tracks?track={track_id}`.

### 3. Tracks list grouping (light touch)
- In `src/pages/Tracks.tsx`, group results into two visual sections:
  - **Core programs** — the original 13 thematic tracks
  - **Companion tracks** — the 22 new short tracks (filtered by a stable id list from `TRACK_META` vs the companion track ids).
- No change to track-detail or module-view behavior.

## Out of scope
- No changes to the companion read view itself (still works as today).
- No new translations in this pass (track names stay in English; matches current track naming).
- No changes to recommendations, achievements, or progress logic — they pick up the new tracks for free.

## Heads-up / conflict with existing rule
Existing memory says guided tracks should have **7–10 lessons**. Companion-derived tracks will have only **3–4 modules** each (the companion's sections). Per your instruction ("one dedicated track per companion") I'm proceeding with 3–4 modules. If you'd rather I expand each companion to a full 7-module curriculum, say the word and I'll generate the extra lessons instead.

## Technical notes
- Inserts use the data tool (no schema changes needed).
- New track ids are generated via `gen_random_uuid()` and captured into the companion file in the same pass.
- All new modules are inserted with `status = 'published'` so they show immediately.
