# Founder dashboard audit + fixes

## What each panel in the Founder view is for

The `/founder` page (restricted to `boluwatifeadegboro3@gmail.com`) is your operator dashboard. Every section is fed by the `founder_dashboard_data()` RPC.

- **Header health pill** — one-sentence weekly health: green / amber / red based on this-week vs last-week active users.
- **Quick stats** — totals right now: therapist signups, client signups, activated therapists (profile complete + invited a client), activated clients (focus areas set + first check-in/Moment), live therapist-client pairs, weekly active users (WoW).
- **Acquisition** — 3-week signup comparison, referral source breakdown for the last 7 days, 14-day daily signup chart split by role.
- **Activation funnels** — where people drop off. Therapist funnel: Signed up -> Profile complete -> Invited client -> Client accepted -> First digest. Client funnel: Signed up -> Focus areas set -> First check-in/Moment -> Returned on day 7 -> 3+ check-ins.
- **Therapists table / Clients table** — sortable user lists with signup, last active, usage frequency (Daily / Weekly / Occasional / Inactive from 7-day distinct activity days), and per-role usage stats. CSV export supported.
- **Engagement** — this-week vs last-week check-ins, Moments breakdown by type, AI conversations started, digests opened (from audit logs), focus areas updated, voice notes recorded.
- **Pairs** — every active therapist-client link with last shared check-in and last digest, plus a Stalled tag if no shared check-in in 14+ days.
- **Retention** — Day-7 return rate, Day-30 return rate, never-returned count, and an "at risk" list (people who were regular last week and haven't returned this week).
- **Focus areas ranked** — most-picked client focus areas across the whole base.
- **Action prompts** — 3 suggested nudges (message a stalled unactivated therapist, check on a stalled pair, TikTok referral status).

## Problems to fix this pass

1. **Last active is stale.** `profiles.last_active_at` is only pinged once, right after `supabase.auth.getSession()` succeeds in `src/lib/auth.tsx`. A therapist or client using the app for hours without reloading never updates it, so the Founder table shows them as inactive even when they're clearly using features. Two-part fix:
   - **Client:** in `src/lib/auth.tsx`, add a fire-and-forget `track-activity` ping every 5 minutes and on `visibilitychange` / `focus`. Keeps the column live without adding a route hook everywhere.
   - **Server:** in a new migration, redefine `public.founder_dashboard_data()` so the `last_active_at` shown per user is `GREATEST(profiles.last_active_at, MAX(activity_at) from _activity_days)`. That way even legacy accounts appear "just used" if they took an action (check-in, moment, tool entry, chat, spiral session) since their last profile ping. Applies to the therapists table, clients table, and the at-risk list. No shape/column changes to the JSON payload, so `Founder.tsx` needs no changes.

2. **Verify new therapists can submit applications.** Already confirmed by reading RLS + code: the RLS policy `Users can insert own applications` allows any signed-in user to insert with `auth.uid() = user_id`, and `TherapistOnboarding.handleSubmit` upserts on `user_id` and then invokes `notify-admins-therapist-application`. First-time submissions work. The only edge case that would fail is an upsert while a row already exists with `status <> 'rejected'` (the UPDATE policy only allows rejected -> pending). New therapists are unaffected. I'll manually trigger the flow via the preview after the fix to confirm end-to-end, but no code change is needed here.

## Files touched

- `src/lib/auth.tsx` — add periodic + visibility-based `track-activity` ping alongside the existing role-refresh interval.
- `supabase/migrations/<new>.sql` — `CREATE OR REPLACE FUNCTION public.founder_dashboard_data()` with the `effective_last_active` change in `t_rows`, `c_rows`, and `at_risk`. Everything else in the function stays byte-for-byte identical.

## Verification

- Type-check with `tsgo`.
- Manually check `/founder` shows a recent Last Active for the current admin user after the client change is loaded.
- Sign up a fresh test therapist, walk through `TherapistOnboarding`, hit Submit, and confirm the row lands in `therapist_applications` with `status='pending'` and the admin email fires.
