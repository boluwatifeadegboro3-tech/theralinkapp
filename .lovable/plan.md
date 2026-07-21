# TheraLink Reliability, Mobile UX & Therapist Refinement

This plan bundles the five workstreams you asked for into one execution pass. No visual redesign — only functional, information‑architecture, and reliability changes.

---

## 1. Invitation email (still failing)

**Diagnosis to confirm first (Step 1 of build):** re-check edge function logs for `send-client-therapist-invite` and `send-transactional-email`. The previous fix moved auth to inline `getClaims`, but the user still sees failure. Likely causes to verify in order:
1. `send-transactional-email` rejecting the invoke because the outer function no longer forwards a user JWT (service-role invoke path may hit a policy).
2. Missing `client-invites-therapist` template registered in the email registry.
3. `client_therapist_invites` insert failing silently (RLS / missing column) — surface real error to client.

**Fix:**
- Add structured error logging around every await in `send-client-therapist-invite` and return the real reason (not `[object Object]`) to the caller.
- Ensure the template `client-invites-therapist` exists and is deployed; scaffold it via the email template tool if missing.
- Return `{ error, code }` JSON so `Onboarding.tsx` can show the specific message; keep the friendly toast but log the code.

---

## 2. "Update today's focus" must regenerate a brand‑new plan

Today, completing the plan leaves the same 4 actions on screen. When the user taps **Update today's focus**, we must:
- Call `generate-focus-plan` with `force: true` and a `reason: 'user_refresh'` flag.
- Server-side: ignore any cached row for today when `force` is set; upsert a new plan seeded from the latest `carrying` tags, recent check-ins, and pulse responses.
- Clear the client cache key for today so the card re-fetches.
- If the user has just changed **Carrying**, auto-invalidate as well (already wired) — verify it still fires.

---

## 3. Global mobile input zoom fix (iOS Safari)

Root cause: any `<input>`/`<textarea>`/`<select>` with computed `font-size < 16px` triggers Safari auto‑zoom, and because the viewport meta lacks `maximum-scale` behavior tuned for this, it never zooms back.

**Approach (no visual change):**
- Keep `viewport-fit=cover`. Do **not** add `maximum-scale=1` (breaks accessibility zoom).
- Add a global CSS rule in `src/index.css`:
  ```css
  @media (max-width: 768px) {
    input, textarea, select, [contenteditable="true"] { font-size: 16px; }
  }
  ```
  Scoped to mobile widths so desktop typography is untouched. Use `font-size: max(16px, 1rem)` where a component intentionally scales up.
- Audit shadcn `Input`, `Textarea`, `Select`, `Command`, `Combobox`, chat composer, search fields, OTP inputs, and any bespoke inputs (onboarding, therapist wizard, notes, reflections, AI prompts) — ensure none override with `text-sm`/`text-xs` on mobile. Where they do, wrap with a `md:text-sm` pattern so mobile stays ≥16px.
- Verify PWA (`display: standalone`) inherits the same styles.

---

## 4. Dead / frozen / double‑tap interaction audit

Not a redesign — a sweep. Deliverables:
- Introduce a small `useAsyncAction` hook that: disables the trigger while pending, shows spinner state, re-enables on error, surfaces toast, and guards against double-submit.
- Retrofit high-risk buttons: invite send, onboarding submit, therapist application submit, reflection save, focus complete, pulse next-step, chat send, connection accept/decline, payment CTAs.
- Grep for `onClick` handlers that are `undefined` / `() => {}` / TODO and either wire them, disable them, or route to a shared `<ComingSoon />` page.
- Ensure every `Link`/`navigate` target exists in the router. Add smoke test list.
- Fix any `setState` after unmount that keeps buttons in loading state (AbortController + mounted ref pattern where needed).
- Confirm browser back works on: onboarding steps, therapist workspace tabs, notification center, client detail.

Output: a short report file `docs/interaction-audit.md` listing every fix.

---

## 5. Therapist experience refinement (keep current design)

### 5.1 Dashboard
- **Hero card** (`GreetingHero.tsx`): add Today's date, Sessions today count, Active clients count next to greeting. Keep card style.
- **Practice Snapshot** (`TherapistStatsGrid.tsx`): replace tiles with: Active Clients, Sessions Today, Clients Requiring Attention, Weekly Engagement, Homework Completion, Avg Mood (7d). Same card visual.
- **Today's Sessions**: unchanged.
- **Thera noticed** (new section below sessions): rename any "AI noticed" copy → "Thera noticed". Each insight groups by client name with bullet evidence and a `Review Client →` / `View Progress →` CTA. Source: existing insight generators; no fabricated data — only render if evidence rows exist.
- **Quick Note**: move below Thera noticed.
- **Open Workspace** shortcut: unchanged.

### 5.2 Clients page
- Above search bar: three summary cards — Improving / Stable / Needs Attention (derived from existing `moodTrend` + risk flags).
- Client cards: add Mood arrow, Engagement %, Homework ✓/✗, Latest Check-in, Risk Level. Same card chrome.

### 5.3 Client workspace tabs
Add new tab **Thera Insights** between Observations and Video Sessions. Sections (data-driven, hide if empty):
Executive Summary · Mood Timeline · Emotional Trends · Journal Highlights · Check-in Patterns · Homework Progress · Goal Progress · Behaviour Patterns · Suggested Discussion Topics · Conversation Starters · Strengths · Areas Requiring Attention. Each row shows the evidence it was derived from.

### 5.4 Notification Centre
- Bell icon (already exists in `NotificationBell.tsx`) opens `/notifications` Notification Centre with tabs: **All · Requests · Activity · Thera Notices**.
- Move all current Requests functionality (connection, session, invitations · pending/accepted/declined/cancelled) into the Requests tab. Retire the standalone Requests page shell — redirect to `/notifications?tab=requests`.
- Activity tab shows homework/journal/check-in/goal events.
- Thera Notices tab shows evidence-based client change notices.

### 5.5 Analytics (replaces Requests in therapist bottom nav)
Bottom nav becomes: **Home · Clients · Tasks · Analytics · Profile**.
New `/therapist/analytics` page: Practice Overview, Mood Trends, Client Progress (Improving/Stable/Declining), Common Themes, Homework Completion, Goal Completion, monthly Practice Summary generated by Thera from real aggregate data only.

### 5.6 Client details page
Reorganise `ClientDetailPanel.tsx` groups: key signals + risk on top, then Prep/Notes/Activity/Thera Insights, deprioritise low-signal blocks. Same visual tokens, tighter spacing/hierarchy.

### 5.7 Performance
- Wrap heavy therapist lists in `memo` + stable keys.
- Replace N+1 queries in client list and insights with batched selects (`.in('id', ids)`).
- Use `useAsyncAction` on all therapist buttons (share with §4).
- Add `<Suspense>` skeletons where routes lazy-load.

---

## Execution order (single pass)

```text
1. Diagnose + fix invite email (§1)
2. Focus plan force-refresh (§2)
3. Global 16px input CSS + audit (§3)
4. useAsyncAction hook + retrofit + dead-link sweep + ComingSoon (§4)
5. Therapist dashboard hero + stats + Thera noticed (§5.1)
6. Clients page summary + richer cards (§5.2)
7. Thera Insights tab (§5.3)
8. Notification Centre tabs + move Requests (§5.4)
9. Bottom nav swap + Analytics page (§5.5)
10. Client detail reorg (§5.6)
11. Perf pass + interaction-audit report (§5.7, §4)
12. Deploy edge functions, verify email queue, smoke test primary flows
```

## Out of scope
- No visual redesign, color/typography/spacing overhaul.
- No new backend beyond what these features require.
- No changes to accessibility zoom gestures.

## Risks & mitigations
- **Email template missing**: scaffold via email tooling before batch send.
- **Global 16px CSS could enlarge a few desktop inputs**: rule is media-query scoped to `max-width: 768px`.
- **Requests page removal**: keep route as redirect to preserve deep links and back-nav.
- **Thera Insights fabrications**: strictly render server-computed evidence; hide sections with no data.
