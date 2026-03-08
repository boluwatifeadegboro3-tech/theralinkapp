
## Findings: 4 genuine issues remaining

### 1. Console error — `AchievementUnlockModal` ref on non-forwardRef component (active in logs)

**Root cause**: `AchievementUnlockModal` renders `AnimatePresence > motion.div > AchievementBadge`. The Radix `Dialog` passes a `ref` into `DialogContent` which propagates through framer-motion's `motion.div` and lands on `AchievementBadge`. `AchievementBadge` is a plain `memo` function component with no `forwardRef` — React throws the console warning.

**Fix**: In `AchievementUnlockModal.tsx`, wrap `AchievementBadge` in a plain `<div>` so the ref from `motion.div` terminates there, never reaching `AchievementBadge`. One-line change.

---

### 2. Remaining `<Link><Button>` patterns (missed in previous round)

The previous fix only covered dashboard components. Two more remain:

- `CheckIn.tsx` lines 298-302, 362-366, 473 — `<Link to="..."><Button variant="hero">` pattern
- `ConsistencyNudgeBanner.tsx` line 30-32 — `<Link to="/check-in"><Button variant="hero">` pattern

Fix: Same `<Button asChild><Link>` flip as before.

---

### 3. Assignments tab: still has N+1 serial profile fetches (line 225-233 `Therapist.tsx`)

The per-client parallel fetch was fixed, but the **assignments enrichment loop** (lines 223-234) still runs a serial `.single()` profile lookup for every assignment. For 50 assignments this is 50 sequential queries.

**Fix**: Collect all unique `client_id`s from `assignmentsData`, batch-fetch all profiles in one `supabase.from('client_profiles_safe').select('id, nickname').in('id', uniqueIds)`, then map nicknames by id. Reduces 50 queries → 1.

---

### 4. `ClientEngagementScore.tsx` — unused orphan component

`ClientEngagementScore.tsx` (a full card with progress bars) exists alongside the new `engagementUtils.ts`-powered pill badge. The old component is **never imported or used anywhere** — it's dead code with hardcoded English strings. Safe to delete, or at minimum it should not be exported if it's not wired up.

**Fix**: Remove the file (dead code cleanup).

---

## Files to change

| File | Change |
|---|---|
| `src/components/achievements/AchievementUnlockModal.tsx` | Wrap `<AchievementBadge>` in `<div>` to stop ref propagation |
| `src/pages/CheckIn.tsx` | Fix 3× `<Link><Button>` → `<Button asChild><Link>` |
| `src/components/dashboard/ConsistencyNudgeBanner.tsx` | Fix `<Link><Button>` → `<Button asChild><Link>` |
| `src/pages/Therapist.tsx` | Batch assignments profile fetch (1 query instead of N) |
| `src/components/therapist/ClientEngagementScore.tsx` | Delete (unused orphan) |

No DB migrations needed.
