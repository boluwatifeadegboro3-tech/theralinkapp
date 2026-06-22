## 1. Fix "Could not save" error from Today's Focus journal

The `check_ins.mode` column has a CHECK constraint allowing only `guided | dump | voice | quick`. `JournalNewEntry.tsx` inserts `mode: 'free'`, which violates it.

- In `src/pages/JournalNewEntry.tsx`, change `mode: 'free'` → `mode: 'dump'` on the insert. No schema change needed.

## 2. Fix clipped "Today's Focus: Acknowledge…" title

The title is rendered in a single-line `<input>` with serif 32px, so a prefilled title overflows horizontally and gets visually clipped under the sticky header on mobile.

- Replace the `<input>` with a 1-row auto-growing `<textarea>` (same styles, `word-wrap`, no horizontal scroll).
- Ensure the sticky header has a solid `CREAM` background + a subtle `box-shadow` on scroll so nothing bleeds through.
- Add `padding-top: 8px` cushion below the sticky header so the title's first line is never visually pinched.

## 3. No word/character limit on journal body

Already no `maxLength` on the body textarea; remove the 60-char cap on `title` too (the user's complaint covers the whole entry). Keep the small "N characters" counter as informational only.

## 4. Capture where users register from (admin-only)

**Capture (client side, on Auth page mount):**
- Read `utm_source / utm_medium / utm_campaign / utm_content / utm_term` from `location.search`.
- Read `document.referrer`.
- Persist to `localStorage` under `tl_attribution` (so it survives the OAuth round-trip).
- On successful sign-up (new user), write the attribution + auth provider (`email` | `google`) to a new `signup_attributions` table.

**New table `public.signup_attributions`** (created via migration):

| column | purpose |
|---|---|
| user_id (PK, FK auth.users) | one row per user |
| provider | `email` / `google` / etc. (from `auth.users.app_metadata.provider`) |
| utm_source, utm_medium, utm_campaign, utm_content, utm_term | tagged-link attribution |
| referrer | first non-empty `document.referrer` |
| landing_path | first path the user hit |
| source_label | derived best-guess: `tiktok`, `facebook`, `instagram`, `google`, `direct`, `other` |

RLS: only admins (`has_role(auth.uid(),'admin')`) can `SELECT`. Users can `INSERT` their own row. GRANT to `authenticated` + `service_role`.

## 5. Simplify Admin Analytics Dashboard

Replace the current dense `AnalyticsDashboard.tsx` with a clean, plain-English "TheraLink Growth" view, structured as 3 short sections:

**A. Headline numbers (5 KPI cards):**
- Total users · New this week · Active this week (any check-in/journal/AI msg) · Therapists signed up · Paid therapists

**B. Growth chart:**
- One line chart: new signups per day, last 30 days (reuse existing `UserGrowthChart`, relabel).

**C. Where users come from (NEW — admin-only):**
- Stacked bar / table: count by `source_label` (TikTok, Facebook, Instagram, Google Ads, Google OAuth, Direct, Other) over the last 30 days.
- Second small table: top 5 raw `utm_campaign` values + count.
- Hidden entirely for non-admins (route already gated under `/admin`, but the section also re-checks `has_role`).

Remove or collapse: the current Risk Flag Trends, Track Popularity, Engagement Metrics, Circle Analytics deep-dives into a single "Advanced (clinical)" accordion so the default view stays simple.

## Technical notes

- Files to edit: `src/pages/JournalNewEntry.tsx`, `src/pages/Auth.tsx` (UTM/referrer capture), `src/components/admin/AnalyticsDashboard.tsx`, `src/hooks/useAdminAnalytics.ts`.
- New file: `src/components/admin/charts/SignupSourceBreakdown.tsx`.
- New migration: create `signup_attributions` + RLS + GRANTs, and a SECURITY DEFINER function `record_signup_attribution(...)` so the client can insert without exposing the table to broad writes.
- Auth flow: write attribution inside the existing `onAuthStateChange` `SIGNED_IN` branch when it's a brand-new user (check `created_at` within last 60s) — works for both email and Google.

## Out of scope (not changed)

- Adding TikTok / Facebook as sign-in providers (Lovable Cloud only supports Email / Google / Apple natively).
- Today's Focus copy or AI logic.
