
## Issues Found + Improvements to Make

### Real bugs found (from console logs + code review)

**1. `AIInsightsPanel` — React ref warning (console error)**
`InsightCard` at line 136-145 wraps `<Button>` inside a `<Link>`. The `Link` component passes a `ref` down to `Button`, but `Button` (from shadcn/ui) in this case appears to not forward refs properly in the context of `variant="soft"` usage. The real fix is to add `asChild` to the `Button` and nest the `Link` contents differently, OR simply replace the `<Link><Button>` pattern with `<Button asChild><Link>` which is the correct shadcn pattern. This affects every `variant="soft"` + `<Link>` usage across 7 places.

Fix: In `AIInsightsPanel.tsx` line 136-145 and all other `<Link><Button>` occurrences — flip to `<Button asChild><Link>` pattern.

**2. `handleSessionPrepClientSelect` stale closure bug**
In `Therapist.tsx`, `handleSessionPrepClientSelect` is a `useCallback` with `[clients]` as its dependency, but inside it calls `handleGenerateSessionPrep(clientId)` which is NOT in the dependency array. When `handleGenerateSessionPrep` changes (it depends on `clients`), the cached `handleSessionPrepClientSelect` may call a stale version. Fix: add `handleGenerateSessionPrep` to the `useCallback` deps array.

**3. `risk_flags` Mark Reviewed — RLS gap**
The `risk_flags` table RLS only allows `UPDATE` by admins. Therapists calling `handleMarkReviewed` will always get an error silently (the code catches it). Fix: add a Supabase DB migration adding an RLS policy allowing therapists to mark `resolved = true` on flags belonging to their connected clients (via `therapist_clients` join).

---

### Functional improvements (high value, low risk)

**4. `fetchData` is N+1 query — serial per-client fetching**
`Therapist.tsx` `fetchData` loops over every client and runs 3 sequential RPCs per client (`get_client_profile_for_therapist`, `get_client_checkins_for_therapist`, `get_client_risk_flags_for_therapist`). For a therapist with 10 clients this is ~30 serial network calls. Fix: wrap all per-client fetches in `Promise.all` (parallel), cutting load time by ~80%.

**5. `ClientCard` action bar overflow on mobile**
The action bar (`flex items-center gap-1.5`) at line 236 has 7 buttons (Chat, Video, Prep, QuickNote, Pencil, View, MoreVertical). On screens < 380px this overflows. Fix: group the secondary actions (QuickNote, Pencil) into the existing `MoreVertical` dropdown, keeping the primary 4 (Chat, Video, Prep, View) visible.

**6. Workspace `saveWorkspace` called on every goal toggle without debounce**
`toggleGoal` and `deleteGoal` in `TherapistWorkspace.tsx` call `saveWorkspace` immediately and synchronously on every click. This means rapid toggles produce multiple overlapping DB writes. Fix: add a simple 500ms debounce using `useRef` + `setTimeout` to batch rapid saves into one.

**7. `SessionPrepTab` — cached prep shows no "last generated" timestamp label**
When session prep loads from cache, the `generatedAt` date shows but there's no visual indicator distinguishing a "cached" result from a freshly generated one. A small `(Cached)` badge or "From [date]" label would help therapists know when to regenerate.

**8. Empty `variant="soft"` — non-existent variant**
`Button` variant `"soft"` is used in 7 places across the codebase but does not exist in the shadcn Button variants. This silently falls back to default styling (no error, just wrong look). Fix: add `soft` as a proper Button variant in `src/components/ui/button.tsx` (secondary-like, muted background, colored text).

---

## Plan: Fix All Issues

### 1. Fix `<Link><Button>` → `<Button asChild><Link>` in AIInsightsPanel + all other occurrences
Files: `AIInsightsPanel.tsx`, `UpcomingCircleSession.tsx`, `PeerCirclesCard.tsx`, `TodaysPractice.tsx`, `InlinePractice.tsx`, `GuidedTracksCard.tsx`, `GetHelp.tsx`

Pattern fix:
```tsx
// Before (broken — passes ref to non-forwardRef component)
<Link to={url}><Button variant="soft">Label</Button></Link>

// After (correct shadcn pattern)
<Button variant="soft" asChild><Link to={url}>Label</Link></Button>
```

### 2. Fix stale closure in `handleSessionPrepClientSelect`
`Therapist.tsx` line 375-389: add `handleGenerateSessionPrep` to `useCallback` deps.

### 3. DB migration: RLS policy for therapists to resolve their clients' risk flags
```sql
CREATE POLICY "Therapists can resolve flags for their clients"
ON public.risk_flags
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM therapist_clients tc
    WHERE tc.therapist_user_id = auth.uid()
    AND tc.client_user_id = risk_flags.user_id
    AND tc.status = 'active'
  )
)
WITH CHECK (resolved = true);
```

### 4. Parallelize `fetchData` N+1 → `Promise.all`
`Therapist.tsx` lines 129-191: wrap the per-client loop body in `Promise.all(clientsData.map(...))` instead of sequential `for...of`.

### 5. Mobile overflow: move `QuickNote` + `Pencil` into MoreVertical dropdown on ClientCard
`ClientCard.tsx`: hide QuickNote button from action bar on mobile, surface it as a dropdown item in the `MoreVertical` menu (already exists). Keep visible on `sm:` and above.

### 6. Debounce `saveWorkspace` in TherapistWorkspace
Add `useRef<ReturnType<typeof setTimeout>>` debounce wrapper around `saveWorkspace` calls in `toggleGoal`, `deleteGoal`, `addGoal`, `addMilestone`, `deleteMilestone`.

### 7. Add `soft` Button variant
`src/components/ui/button.tsx`: add `soft: 'bg-primary/10 text-primary hover:bg-primary/20 border-0'` to `cva` variants.

### 8. Session Prep cached badge label
`SessionPrepTab.tsx`: when `generatedAt` comes from cache (not a fresh generate), show a `Clock` badge "Cached · [time ago]" with a different color vs the fresh "Generated [time ago]".

---

## Files to change

| File | Change |
|---|---|
| `src/components/ui/button.tsx` | Add `soft` variant to `cva` |
| `src/components/dashboard/AIInsightsPanel.tsx` | Fix `<Link><Button>` → `<Button asChild><Link>` |
| `src/components/dashboard/UpcomingCircleSession.tsx` | Fix `<Link><Button>` pattern |
| `src/components/dashboard/PeerCirclesCard.tsx` | Fix `<Link><Button>` pattern |
| `src/components/dashboard/TodaysPractice.tsx` | Fix `<Link><Button>` pattern |
| `src/components/dashboard/InlinePractice.tsx` | Fix `<Link><Button>` pattern |
| `src/components/dashboard/GuidedTracksCard.tsx` | Fix `<Link><Button>` pattern |
| `src/pages/GetHelp.tsx` | Fix `<Link><Button>` + `<a><Button>` pattern |
| `src/pages/Therapist.tsx` | Fix stale closure; parallelize fetchData |
| `src/components/therapist/ClientCard.tsx` | Move QuickNote/Pencil to dropdown on mobile |
| `src/components/therapist/TherapistWorkspace.tsx` | Debounce saveWorkspace |
| `src/components/therapist/SessionPrepTab.tsx` | Cached badge indicator |
| DB migration | RLS: therapist can resolve risk_flags for their clients |

No new tables needed. One migration for the RLS fix.
