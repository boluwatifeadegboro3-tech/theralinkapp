## Your history — unified Journal + Check-ins page

Replace `/journal` and `/reflections` with a single `/history` page that mirrors the uploaded mockups (tabbed Journal / Check-ins) but rendered in TheraLink's existing cream + Cormorant Garamond / DM Sans aesthetic.

### Routing
- New page: `src/pages/History.tsx` mounted at `/history`.
- Old routes `/journal` and `/reflections` redirect to `/history` (default tab: `journal`). Deep link supported via `?tab=checkins`.
- `/journal/new` (existing entry composer) stays as-is; "New entry" button on the Journal tab links to it.
- Update internal links (`MobileBottomNav`, dashboard cards, `Reflections` callers, etc.) to point at `/history`.

### Data model (extend, don't fragment)
Everything stays in `check_ins`. One small migration adds the columns the page needs:
- `entry_type` text not null default `'check_in'` — values: `'check_in' | 'journal'`
- `title` text — short label shown on Journal cards (e.g. "What am I actually afraid of?")
- Backfill: rows with non-null `reflection_text` and `mood_int IS NULL`-ish heuristic stay as check_in; everything existing keeps `'check_in'` (safe default).
- Index on `(user_id, entry_type, created_at desc)`.

Write paths:
- `JournalNewEntry.tsx` insert sets `entry_type='journal'`, `mode='free' | 'guided'`, and `title` derived from the first non-empty line / first prompt (truncated to ~60 chars). Mood/stress no longer forced to `5` for journal entries — saved as null so journal cards don't show a misleading mood pill.
- Quick check-in flow keeps `entry_type='check_in'` (default).

### Page structure (`History.tsx`)
Single page, cream theme, mobile-first, left-pinned on desktop per layout rule.

```text
┌─ Header: ← Your history ──────────────────┐
│ Segmented tabs:  [ Journal ] [ Check-ins ]│
│ Filter chips: All time · This week · ...  │
│   (Journal only adds: Guided · Free)      │
│ Insight banner card                       │
│   - Journal tab: "{n}-day streak"         │
│   - Check-ins tab: "{n} check-ins / 30d"  │
│   - Right-side action → "View insights"   │
│ Date-grouped list (Today / Yesterday /    │
│   This week / Last week / Month names)    │
│   Each card opens existing EntryDetail-   │
│   Dialog.                                 │
└───────────────────────────────────────────┘
```

Card variants:
- **Journal card**: title (Cormorant Garamond), date/time top-right, 2-line italic excerpt, mood-tag pill (left, colored dot) + entry-type pill (right: Guided / Free write).
- **Check-in card**: mood emoji + dominant feeling label as title, time-of-day sub-label ("Morning check-in" derived from `created_at` hour), 3-line reflection excerpt, feeling-tag pills.

Empty state per tab with a CTA ("Start a journal entry" / "Do a check-in").

### Files touched
- New: `src/pages/History.tsx`, `src/components/history/JournalCard.tsx`, `src/components/history/CheckinCard.tsx`, `src/components/history/HistoryInsightBanner.tsx`, `src/components/history/HistoryTabs.tsx`.
- Edit: `src/App.tsx` (route + redirects), `src/pages/JournalNewEntry.tsx` (insert payload), `src/pages/Journal.tsx` & `src/pages/Reflections.tsx` (replaced with `<Navigate to="/history">`), `src/components/MobileBottomNav.tsx` and any dashboard CTAs linking to `/journal` or `/reflections`, `src/config/pageMeta.ts` (add `history` meta).
- Migration: add `entry_type`, `title`, index on `check_ins`.
- i18n: add a small `history.*` namespace to `en/common.json` (other locales fall back to English keys).

### Out of scope
- No new analytics/insights logic — "View insights" links to the existing `/progress` page.
- Streak math reuses `useEveningRitualStreak`-style util; if none fits journal, add a tiny local helper computing consecutive-day journal entries.
- Theme stays cream; the dark mockup is used only as layout reference.
