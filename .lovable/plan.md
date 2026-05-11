## Why you're seeing zeros

The `/founder` page IS running on live data — the RPC call is just failing silently with a SQL error, so the UI falls back to zeros.

Network log from your session:
```
POST /rpc/founder_dashboard_data → 400
{"code":"42703","message":"column s.used_by does not exist"}
```

Your database actually has **6 therapist accounts**, **5 applications**, **2 connected clients**, and **2 invite tokens** — they just aren't reaching the UI because of this bug.

## The bug

Inside `public.founder_dashboard_data()`, the `clients_invited` sub-query does a `UNION` and then checks two column names on the result:

```sql
SELECT COUNT(*)::int FROM (
  SELECT client_user_id FROM therapist_clients tc WHERE ...
  UNION
  SELECT used_by         FROM therapist_invite_tokens tit WHERE ...
) s
WHERE s.client_user_id IS NOT NULL OR s.used_by IS NOT NULL
```

In Postgres, a `UNION` subquery only exposes the column names from the **first** SELECT, so `s.used_by` doesn't exist → the whole function aborts → the page shows zeros everywhere.

## Fix (one migration, no code changes)

Recreate `public.founder_dashboard_data()` with the sub-query rewritten so both branches of the UNION share a single column name, e.g.:

```sql
SELECT COUNT(*)::int FROM (
  SELECT client_user_id AS uid FROM therapist_clients tc
    WHERE tc.therapist_user_id = p.id AND tc.client_user_id IS NOT NULL
  UNION
  SELECT used_by AS uid FROM therapist_invite_tokens tit
    WHERE tit.therapist_user_id = p.id AND tit.used_by IS NOT NULL
) s
```

Everything else in the function stays as-is. The founder-only auth gate, all summary counts, the funnel, the therapist/client tables and the "Live data" caption are unchanged.

## Files touched

- New migration: `supabase/migrations/<ts>_fix_founder_dashboard_union.sql` — `CREATE OR REPLACE FUNCTION public.founder_dashboard_data()` with the corrected UNION.

No frontend changes. After the migration runs, the founder view will immediately show the 6 therapists, 5 applications, 2 clients, etc., from your real records.

## Out of scope

- No layout changes to `/founder`.
- No changes to the empty-state nudge or `FirstClientGuide` (already in place from the previous step).
