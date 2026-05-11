
# Remove Therapist Home, gate `/founder` access from Profile, rebuild `/founder` to match PDF

## 1. Delete the Therapist Home calm overview

- Delete `src/pages/TherapistHome.tsx`.
- In `src/App.tsx`: remove the lazy import and the `/therapist-home` route (or whatever path it's mounted at).
- In `src/pages/Auth.tsx` and `src/pages/Dashboard.tsx`: remove any redirect/branching that sent therapists to `/therapist-home`. Therapists land directly on `/therapist` (the console) after login, same as before this experiment.
- Verify nothing else links to `/therapist-home` (`rg therapist-home`) and clean up stray references.

## 2. Add private founder link in Profile

- In the Profile page, append a tiny inline row at the very bottom (below feedback / sign-out, above footer):
  - Renders **only** when `user.email?.toLowerCase() === 'boluwatifeadegboro3@gmail.com'`.
  - Plain text link "Founder view →" in `text-xs text-muted-foreground/60`, no icon, no card. Visually almost invisible to anyone else looking over the shoulder.
  - Navigates to `/founder`.
- No other navigation entry anywhere (no sidebar, no header, no sitemap).

## 3. Rebuild `/founder` to match the PDF exactly (editorial design, live data)

Replace the current black-and-white `src/pages/Founder.tsx` with a layout that mirrors the PDF screenshot:

```
+---------------------------------------------------------+
|  Theralink — Founder View                               |
|  Private dashboard. Visible only to you.                |
|                          Last refreshed 19:42  ↻ Refresh|
| ─────────────────────────────────────────────────────── |
|                                                         |
|  REAL ACTIVE USERS THIS WEEK            ○ Funnel is     |
|  3 / 11 signed up                         leaking.      |
|  Active = signed up, completed            Look at the   |
|  onboarding, and did at least one         funnel below. |
|  meaningful action in the last 7 days.                  |
|                                                         |
|  ┌──────────────── STATUS KEY ─────────────────────┐    |
|  │ Active — used in last 7 days                    │    |
|  │ Stuck — signed up, no meaningful action         │    |
|  │ Cold — no activity in 14+ days                  │    |
|  └─────────────────────────────────────────────────┘    |
|                                                         |
|  Therapists                                             |
|  11 therapists touched the platform this week.          |
|  ┌─ SIGNED UP ─────┐  ┌─ COMPLETED ONBOARDING ──┐       |
|  │ 11              │  │ 6 / 11                  │       |
|  │ All time        │  │ 5 stuck mid-flow (amber)│       |
|  └─────────────────┘  └─────────────────────────┘       |
|  ┌─ INVITED A CLIENT ┐  ┌─ ACTIVE THIS WEEK ───┐        |
|  │ 3 / 11            │  │ 3 / 11               │        |
|  │ Only 27% activated│  │ Logged in past 7 days│        |
|  └───────────────────┘  └──────────────────────┘        |
|                                                         |
|  Clients                                                |
|  4-up stat grid: Invited / Completed onboarding /       |
|  Check-ins this week / Digests viewed                   |
|                                                         |
|  The funnel — where people are dropping off             |
|  Table: Step | Count | %  | Lost                        |
|                                                         |
|  All therapists                                         |
|  [All] [Active] [Stuck] [Cold]  [search…]               |
|  Table: status pill | therapist | signed up |           |
|         onboarding | clients invited | last login       |
|                                                         |
|  All clients                                            |
|  [All] [Active] [Stuck] [Never accepted] [search…]      |
|  Table: status pill | client | therapist |              |
|         onboarding | check-ins | last check-in          |
+---------------------------------------------------------+
```

### Visual specs (matches the PDF)
- Background: warm cream `#FAF6EF` (page-only override, not added to design tokens).
- Body text: warm taupe `#8B7E6E` for labels, deep forest `#1F3A2E` for big numbers.
- Headlines `Theralink — Founder View`, `Therapists`, `Clients`, `All therapists`, `All clients` set in a serif (Tailwind's `font-serif` → Georgia stack; no new font added).
- Big stat numbers: serif, ~`text-5xl`, italic-style PDF-feel using `font-serif` regular.
- Cards: 1px taupe border, generous `p-6`, rounded `rounded-md`, no shadow.
- Status pills: small caps, soft backgrounds — Active = forest green text on green-50, Stuck = amber text on amber-50, Cold = terracotta text on red-50. Counts of `0` and overdue last-login show in the same status colour.
- Filter chips above tables (`All (n)` etc.) and a search input that filters table rows by name or email client-side.
- Page is desktop-first but responsive: stat grids collapse 1-col on mobile, tables become horizontally scrollable.

### Data — live, via one expanded RPC
Replace `public.founder_dashboard_data()` (created last turn) with a new version that returns everything the PDF needs:

```jsonc
{
  "generated_at": "...",
  "headline": { "active_this_week": 3, "total_signed_up": 11 },
  "therapists_summary": {
    "signed_up": 11,
    "completed_onboarding": 6,
    "stuck_mid_flow": 5,
    "invited_a_client": 3,
    "active_this_week": 3
  },
  "clients_summary": {
    "invited": 8,
    "invited_by_therapists": 3,
    "completed_onboarding": 5,
    "invites_unaccepted": 3,
    "checkins_this_week": 14,
    "clients_checking_in_this_week": 4,
    "digests_viewed_this_week": 7
  },
  "funnel": [
    { "step": "Signed up", "count": 11 },
    { "step": "Completed onboarding", "count": 6 },
    { "step": "Invited a client", "count": 3 },
    { "step": "Client accepted invite", "count": 3 },
    { "step": "Client did a check-in", "count": 3 },
    { "step": "Therapist viewed digest", "count": 2 }
  ],
  "therapists": [
    { "user_id":"…","name":"…","email":"…","signed_up":"…",
      "onboarding_complete":true,"clients_invited":2,
      "last_active_at":"…","status":"active|stuck|cold" }
  ],
  "clients": [
    { "user_id":"…|null","name":"…","email":"…",
      "therapist_name":"…","onboarding_complete":true|false|null,
      "checkins_total":6,"last_checkin_at":"…",
      "status":"active|stuck|cold","invite_accepted":true|false }
  ]
}
```

Definitions used in SQL:
- **Therapist signed up** = profile with `intent_role='therapist'` OR with approved `therapist_applications` row.
- **Onboarding complete (therapist)** = approved `therapist_applications` row.
- **Invited a client** = ≥1 row in `therapist_invite_tokens` OR `therapist_clients` for this therapist.
- **Active this week** = `profiles.last_active_at >= now() - 7d`.
- **Status (therapist)**: `active` if last_active ≤ 7d, `cold` if > 14d, otherwise `stuck`.
- **Client invited** = client present in `therapist_clients` (either by `client_user_id` or pending invite token).
- **Onboarding complete (client)** = `profiles.onboarding_completed = true`.
- **Status (client)**: `active` if last check-in ≤ 7d, `stuck` if accepted but no check-in, `cold` if invite not accepted.
- **Digests viewed this week** = `audit_logs` rows with `operation='THERAPIST_VIEW_SESSION_WINDOW'` in last 7d.

Function stays `security definer`, `search_path = public`, gated to `boluwatifeadegboro3@gmail.com` inside the function body.

### Page behaviour
- Single `useQuery`/`useEffect` fetch on mount + manual Refresh button → updates `lastRefreshed`.
- Filter chips and search are pure client-side state.
- Sortable column headers preserved on both tables (default: last_active desc / last_checkin desc).
- `<meta name="robots" content="noindex,nofollow">` and document title `Founder view`.

## Out of scope
- No charts, no CSV export, no email digest.
- No design-system tokens changed — the cream palette is scoped to this page only.
- No new fonts loaded.
