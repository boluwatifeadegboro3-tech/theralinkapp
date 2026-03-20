
## Two fixes to `src/pages/Dashboard.tsx`

### Issue 1 — Dead space / "don't like it like this"

From the screenshots, the hero arch ends with `pb-12` (48px) at the bottom, then the progress section adds `mt-8` (32px) on top — that's ~80px of dead air between the quote and "YOUR PROGRESS". When the user has already checked in (no check-in card visible), this gap is completely empty and looks unfinished.

**Fix:** 
- Reduce hero arch bottom padding from `pb-12` → `pb-6`
- Pull the progress section up with `-mt-2` (slight overlap) and tighten to `mt-4 mb-6` instead of `mt-8 mb-8`
- Tighten the quote block from `my-4` → `my-3` to reduce internal breathing slightly
- The result: the greeting, streak, quote, and "YOUR PROGRESS" stats feel like one unified section rather than two disconnected blocks with a canyon between them

### Issue 2 — "Full report" must show the report, not redirect to /progress

Currently `Full report >` is a `<Link to="/progress">` — it takes the user away from the dashboard entirely.

**Fix:**
- Add `reportOpen` state to the Dashboard component
- Change the `Full report` link to a `<button onClick={() => setReportOpen(true)}>`
- Add a `Dialog` containing `<ProgressReportGenerator userName={profile.nickname || 'User'} />` — this already has its own date range selector, preview, and PDF download built in
- Import `ProgressReportGenerator` from `@/components/reports`

### Files changed
- `src/pages/Dashboard.tsx` only

### Summary of changes
```
Hero arch:      pb-12 → pb-6    (removes dead space at arch bottom)
Progress sec:   mt-8 mb-8 → mt-4 mb-6  (tighter connection to hero)
Quote block:    my-4 → my-3     (minor tightening)
Full report:    <Link to="/progress"> → button → opens Dialog with ProgressReportGenerator
```
