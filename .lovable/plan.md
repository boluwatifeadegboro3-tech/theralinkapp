
## Dashboard: Minimal & Calm Redesign

The user wants: fewer cards, better visual consistency, a lighter header, and a more breathable "wellness journal" feel. The issues are:

1. **Header is heavy** — logo + full nav + dropdown + language selector + bell + settings icon all on one row feels corporate
2. **Cards are inconsistent** — TodayFocusCard and QuickActionHub have different internal padding, border treatments, and background tints that clash
3. **Too many card borders** — every section is a Card with visible borders; it looks like a dashboard from a project management tool, not a wellness app
4. **QuickActionHub** — a full 2×2 grid card with a compass icon, "Explore all" button, and dismiss button is visually heavy for something that's just 4 quick links
5. **Streak pills + greeting** — still two separate vertical chunks that could be one line

---

## What to Change

### 1. Slim the header
- Remove the language selector from the header (still accessible via profile/settings)
- Move the desktop nav links from `DashboardNav` into the header's Resources dropdown (they're duplicated anyway)
- Result: header = Logo | (role-based console dropdown) | notification bell | settings icon — much cleaner

### 2. Merge greeting + streak into one clean row
- Single `<h1>` for the greeting with the streak inline as a small subdued badge on the same line
- Remove the separate `<div className="flex items-center gap-2 mt-1">` streak pill block
- Result: one compact line instead of two stacked elements

### 3. Replace QuickActionHub 2×2 grid card with a flat horizontal pill row
- 4 pills horizontally scrollable: `Anxious · Stressed · Sad · Spiraling`
- No card border, no title, no compass icon, no "Explore All" button — just subtle rounded pills
- Dismissal stays (session-based)
- This removes ~120px of vertical height from above the fold

### 4. Remove explicit card borders from TodayFocusCard
- Change `border-border/60` → `border-transparent` with a soft `shadow-sm` instead
- This makes it look like a floating section rather than a form widget

### 5. Reduce `container px-4 py-6` top padding to `py-4` on the main content area
- Tightens the gap between header and greeting

### 6. Accordion toggle: make it more inviting
- Change from a bordered button to a subtle `text-muted-foreground` link with a divider line — less "settings panel", more "see more"

---

## Files to Change

```text
src/components/dashboard/DashboardHeader.tsx
  - Remove <LanguageSelector /> from header
  - Remove DashboardNav (its links are already in the Resources dropdown)

src/components/dashboard/QuickActionHub.tsx
  - Replace Card + 2×2 grid with a horizontal scrollable pill row
  - Remove compass icon, title, "Explore All" button
  - Keep 4 actions as compact pill-style buttons, keep session-dismiss

src/components/dashboard/TodayFocusCard.tsx
  - border-border/60 → border-transparent, add shadow-sm

src/pages/Dashboard.tsx
  - Merge greeting + streak into one single line (inline streak badge)
  - Change main py-6 → py-4
  - Replace accordion toggle button with a subtle divider + "See more" text link style
```

No database changes needed. Pure layout and style.
