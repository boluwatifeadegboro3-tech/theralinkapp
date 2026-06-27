
## Three focused changes

### 1. Remove the duplicate "I'm Spiraling" button on the dashboard
The home screen currently shows the green "I'm Spiraling" button under "If you're in crisis", and then immediately below in the "Right now" Moments grid there is also an "I'm spiralling" card (and "I feel far away" etc.) — so users see the same action twice.

Fix:
- Keep the prominent green "I'm Spiraling" button under "If you're in crisis" (this is the crisis entry point).
- Filter the `spiralling` and `far-away` moments out of the `MomentsGrid` on the Dashboard so the grid stays for everyday regulation (Ground, Overwhelmed, Anger, Grief, etc.) and never duplicates the crisis CTA.
- No change to `/moments` deep pages — they remain reachable from the spiraling flow.

### 2. Remove the "Take five minutes to reflect" card from the dashboard
You don't like the `ReflectEntryCard`. Remove it from `src/pages/Dashboard.tsx` entirely. The `/reflect` route stays accessible from Today's Focus steps and from Thera AI, but it no longer takes a dedicated slot on the home screen.

### 3. Redesign the History / Journal & Check-in history screen

Goal: a single calm, journal-like timeline — not two separate lists, not a dense feed. Same visual language as the new home screen (cream surface, Cormorant Garamond italic titles, quiet labels, lots of breathing room).

Structure of `/history`:

```
HISTORY                                ← 10px small-caps, ink-muted, 2px tracking
"A quiet record of what you noticed."  ← Cormorant italic subline, 14px

[ Filter chips ]   All · Journal · Check-ins      ← text-only chips, no pills
                                                    underline under active

— Today ————————————————————————       ← thin date divider (1px #efeae0)
                                          label: small caps, 10px, ink-muted

 Mood check in                  9:14am ← entry row (see below)
 Felt steady after the walk.

 Journal · Morning pages        7:02am
 I noticed the tightness easing when I…

— Yesterday ————————————————————————

 ...

— This week ————————————————————————

 ...

— Earlier ————————————————————————

 ...

                       View all entries     ← soft text link, no button chrome
```

Entry row spec (unified for both journal and check-ins):
- Plain cream background `#f4f1ea`, 1px border `#efeae0`, no shadow.
- 16px vertical padding, 16px horizontal, 12px gap between cards.
- Top line: tiny eyebrow tag in small caps 9px ink-muted — `MOOD CHECK IN` / `JOURNAL` / `EVENING RITUAL` / `REFLECT` — plus the time on the right.
- Title line: Cormorant Garamond italic, 14px, forest green. For check-ins this is the mood word ("Steady", "Heavy", "Tender") derived from score + tags, not a raw number. For journals it's the title or first sentence.
- One preview line: 12px ink-soft, single line truncated.
- No avatars, no mood emoji, no score badges, no action icons. Whole row is tappable.

Grouping:
- Group entries by relative date buckets: Today, Yesterday, This week, Earlier.
- Each bucket header is a thin 1px divider with a small-caps label sitting on it.
- Show first 10 entries; "View all entries" text link reveals the rest in chunks of 20.

Empty state:
- Single Cormorant italic line, centered: *"Nothing here yet. Your first check in is just a tap away."* No illustration, no card.

Dashboard "Recent" preview (already redone) stays as the 3-entry teaser and links into this redesigned `/history`.

### Files touched

- `src/pages/Dashboard.tsx` — remove `<ReflectEntryCard />`; pass a hidden-moments prop or filter to `MomentsGrid` to drop `spiralling` and `far-away`.
- `src/components/dashboard/MomentsGrid.tsx` — accept an `exclude` list (or hardcode on dashboard) so the grid renders without the two crisis duplicates.
- `src/pages/History.tsx` — rebuild layout: unified timeline, date-bucket grouping, filter chips, text "View all entries" link, new empty state.
- `src/components/history/JournalCard.tsx` and `CheckinCard.tsx` — align both to the shared entry-row spec above (eyebrow tag, italic title, single preview line, corner time, no icons).
- No backend, no schema, no route changes.

### Out of scope
- No changes to Today's Focus, Theralink Notice, Moments deep pages, or `/reflect` itself.
- No changes to the home-screen order beyond removing the Reflect card and de-duplicating the spiraling tile.
