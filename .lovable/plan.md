
# Private Founder Dashboard at `/founder`

## Goal
A no-frills internal page only you (boluwatifeadegboro3@gmail.com) can see, summarising platform state in 10 seconds. Numbers shown in Part 1 above are reproduced live, refreshable on demand.

## Access control
- Route `/founder` added to `src/App.tsx` (lazy import).
- Page reads `useAuth()`. While loading → spinner. If no user, or `user.email !== 'boluwatifeadegboro3@gmail.com'` → `<Navigate to="/" replace />`.
- Not added to any nav, sidebar, or sitemap. `robots` meta = noindex on the page.
- No new DB tables, no RLS changes. All data fetched via existing client-side Supabase queries; page is gated client-side AND every query already runs under your own session — RLS will return what your account can see, which for you (a therapist) is limited. **See "Backend RPC" below — required for full visibility.**

## Backend: one new SECURITY DEFINER RPC
Because RLS would otherwise hide other users' rows from your therapist account, we add a single read-only RPC that returns aggregated + per-row data, gated to your email inside the function.

```sql
create or replace function public.founder_dashboard_data()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
  result jsonb;
begin
  select email into v_email from auth.users where id = auth.uid();
  if v_email is null or lower(v_email) <> 'boluwatifeadegboro3@gmail.com' then
    raise exception 'Unauthorized';
  end if;

  -- builds: { stats: {...9 numbers...}, therapists: [...], clients: [...] }
  -- using the exact SQL already validated in Part 1
end;
$$;
```

Single round-trip, no RLS leaks, no client-side joins.

## Page structure (`src/pages/Founder.tsx`)

```
+-----------------------------------------------------------+
| TheraLink — Founder view        Last refreshed: 14:02:11  |
|                                            [ Refresh ]    |
+-----------------------------------------------------------+
| 9-stat grid (3 cols × 3 rows on desktop, 2 cols mobile)   |
|  Big number (text-4xl) + small label, plain bg-white card |
+-----------------------------------------------------------+
| Therapists (5)                                            |
|  Email | Name | Signed up | Onboarded | Clients | Last act|
|  sortable column headers (click to toggle asc/desc)       |
|  default sort: last_active_at desc                        |
+-----------------------------------------------------------+
| Clients (27)                                              |
|  Email | Name | Therapist | Signed up | Onboarded |       |
|  Check-ins | Last check-in | Last active                  |
|  default sort: last_checkin desc nulls last               |
+-----------------------------------------------------------+
```

- Plain Tailwind, no design tokens, no animations, system font, `bg-white text-black`. Tables use `<table>` with `border-collapse`, sticky header.
- Sorting is client-side state — clicking a header re-sorts the in-memory array.
- Refresh button re-invokes the RPC and updates `lastRefreshed = new Date()`.
- Auto-refresh on mount only; no polling.

## Field clarifications (matching Part 1 caveats)
- "Full name" = `therapist_applications.full_name` for therapists, `profiles.nickname` for clients (no `full_name` column on profiles).
- "Last login" labelled **"Last active"** — uses `profiles.last_active_at`. Auth doesn't expose true last_login client-side.
- "Onboarded" for therapists = approved application; for clients = `profiles.onboarding_completed = true`.
- "Session digests viewed this week" = count of `audit_logs` rows with `operation = 'THERAPIST_VIEW_SESSION_WINDOW'` in the last 7 days.

## Files
- `supabase/migrations/<ts>_founder_dashboard_rpc.sql` — the RPC above.
- `src/pages/Founder.tsx` — the page (≈250 lines, self-contained, no shared components).
- `src/App.tsx` — add lazy route `{ path: "/founder", element: <Founder /> }`.

## Out of scope
- No nav links, no menu entry, no email digest, no charts.
- No CSV export (can add later if you want).
- No editing/admin actions — read-only.
