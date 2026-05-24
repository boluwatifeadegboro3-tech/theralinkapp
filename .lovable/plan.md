## Goal

Rebuild the private `/founder` dashboard so it answers two questions on every section: **what is happening** and **should I worry about it?** Insights lead, data supports.

Access stays locked to your admin email (`boluwatifeadegboro3@gmail.com`) — defense-in-depth via SECURITY DEFINER RPC + frontend gate.

---

## 1. Backend — expand `founder_dashboard_data()` RPC

Replace the existing function with a single, larger SECURITY DEFINER RPC that returns one JSON payload powering the whole dashboard (one round trip, easy CSV/refresh).

New fields added to the payload:

- **header_health**: `{ status: 'green'|'amber'|'red', sentence: string }` derived from this-week vs last-week signups and at-risk count
- **quick_stats** (6 cards): therapist signups, client signups, activated therapists, activated clients, live pairs, WoW active-user % — each with `current`, `prev`, `delta`
- **acquisition**:
  - `new_this_week` { therapists, clients }
  - `source_breakdown` (TikTok / LinkedIn / Direct / Therapist invite / Unknown — pulled from `profiles.referral_source` / UTM if present, else `unknown`)
  - `daily_signups_14d` (array of {date, therapists, clients})
  - `three_week_comparison` (this / last / prior)
- **therapist_funnel** & **client_funnel**: array of `{ step, count, pct_of_top, drop_pct }`
  - Therapist: Signed up → Profile complete → Invited first client → Client accepted → First digest received
  - Client: Signed up → Focus Areas set → First check-in OR Moment tap → Returned on day 7 → 3+ check-ins
- **therapists** table (rich): name, email, signed_up, last_active_at, usage_frequency (Daily/Weekly/Occasional/Inactive), clients_connected, digests_received, discoverability (on/off/pending), activated (bool)
- **clients** table (rich): name, email, signed_up, last_active_at, usage_frequency, checkins_total, moments_total + top moments, ai_conversations_total, therapist_connected (bool), source, activated (bool)
- **engagement**:
  - checkins this week vs last
  - moments_breakdown_week (counts per Moment slug: spiralling, overwhelmed, ground, far-away, anger, grief) — derived from `user_tool_entries` / route events
  - ai_conversations_this_week
  - digests_opened_this_week (from `audit_logs` `THERAPIST_VIEW_SESSION_WINDOW`)
  - focus_areas_updated_this_week
  - voice_notes_this_week
- **pairs**: therapist_name, client_name, connected_at, last_checkin_at, last_digest_at, status (active / stalled if no check-in 14d+)
- **retention**:
  - day7_return_rate { numerator, denominator }
  - day30_return_rate
  - never_returned_count
  - at_risk: list of users previously daily/weekly now silent 7–14d
- **focus_areas_ranked**: aggregated counts from `profiles.focus_areas` / `support_goals`
- **action_prompts**: up to 3 generated strings (e.g. "Sarah H signed up 5 days ago and hasn't activated")
- **section_insights**: `{ acquisition, activation, engagement, retention, pairs, focus_areas }` — one plain sentence each, generated server-side

Usage frequency rules (computed in SQL):
- Daily: active 5+ of last 7 days
- Weekly: active 2–4 of last 7
- Occasional: active in last 14 but not last 7
- Inactive: no activity in 14+ days

Activated definitions:
- Therapist: profile complete (approved application OR bio set) **AND** ≥1 client invited
- Client: focus areas set **AND** (≥1 check-in OR ≥1 moment tap)

Auth guard stays the same: function raises `Unauthorized` unless `auth.email() = 'boluwatifeadegboro3@gmail.com'`.

---

## 2. Frontend — rebuild `src/pages/Founder.tsx`

Split into focused components under `src/components/founder/`:

- `HealthBanner.tsx` — single sentence with 🟢/🟡/🔴 dot, cream card, full-width
- `QuickStats.tsx` — 6 stat cards with WoW arrow + delta
- `AcquisitionSection.tsx` — insight sentence + source breakdown + 14-day bar chart (recharts) + 3-week comparison
- `FunnelSection.tsx` — two side-by-side funnels with drop-off %
- `TherapistTable.tsx` — sortable columns, status pills, row click → side drawer detail panel, CSV export button
- `ClientTable.tsx` — same pattern + moments-as-tags column
- `EngagementSection.tsx` — insight + moments bar chart + small metric grid
- `PairsSection.tsx` — list with Active/Stalled pill
- `RetentionSection.tsx` — plain-language stats ("4 in 10 came back…") + at-risk list with traffic-light dots
- `FocusAreasSection.tsx` — ranked list
- `ActionPrompts.tsx` — bottom "This week, consider:" card

Shared utilities:
- `src/lib/founder/formatters.ts` — `humanize(numerator, denominator)`, `fmtRelativeExact()` ("Today, 2:14pm"), `frequencyLabel()`, `trafficLight()`
- `src/lib/founder/exportCsv.ts` — generic CSV writer for the two tables

Page-level:
- Manual **Refresh** button in header (re-invokes RPC, no full reload, shows spinner)
- 400ms soft fade-in on mount (`transition-opacity duration-[400ms]`)
- Mobile-readable but desktop-first (`max-w-[1400px] mx-auto`, tables become horizontally scrollable on mobile)
- Access gate: `useAuth()` → if email ≠ founder email, `<Navigate to="/" />`

---

## 3. Design tokens

Reuse existing palette already in `Founder.tsx`:
- Background `#FAF6EF` (cream)
- Sage green = healthy, amber = watch, soft red/terracotta = needs attention
- Section headings: Cormorant Garamond italic (insight sentence) + Outfit body
- Tables: roomy padding, hairline `#E4DDD0` borders, no dense zebra striping

Add Cormorant Garamond if not already loaded (check `index.html` / Tailwind config during build).

---

## 4. Files touched

```text
supabase/migrations/<timestamp>_founder_dashboard_v2.sql   (replace RPC)
src/pages/Founder.tsx                                       (rewrite as composition)
src/components/founder/HealthBanner.tsx                     (new)
src/components/founder/QuickStats.tsx                       (new)
src/components/founder/AcquisitionSection.tsx               (new)
src/components/founder/FunnelSection.tsx                    (new)
src/components/founder/TherapistTable.tsx                   (new)
src/components/founder/ClientTable.tsx                      (new)
src/components/founder/EngagementSection.tsx                (new)
src/components/founder/PairsSection.tsx                     (new)
src/components/founder/RetentionSection.tsx                 (new)
src/components/founder/FocusAreasSection.tsx                (new)
src/components/founder/ActionPrompts.tsx                    (new)
src/components/founder/UserDetailDrawer.tsx                 (new — row click panel)
src/lib/founder/formatters.ts                               (new)
src/lib/founder/exportCsv.ts                                (new)
```

---

## 5. Caveats / assumptions to confirm

1. **Signup source**: I'll read from `profiles.referral_source` if present, falling back to `'unknown'`. If you store UTM differently (e.g. a separate `acquisition_events` table), tell me and I'll wire that instead.
2. **Moment taps**: I'll count rows in `user_tool_entries` whose `tool_type` matches the 6 Moment slugs. If Moments are tracked elsewhere (e.g. route analytics), point me at the table.
3. **AI conversations**: I'll count `chat_conversations` rows where `kind='thera_ai'` (or equivalent). Will confirm exact field on implementation.
4. **Discoverability**: derived from `profiles.therapist_available` (`on`) / null bio (`pending`) / explicit off.

I'll proceed with those assumptions unless you flag a different source.

---

## Testing walkthrough (after ship)

1. Open `/founder` while logged in as you → dashboard loads; logged in as anyone else → redirected.
2. Health banner reflects this week's signup delta.
3. Click **Refresh** → spinner shows, payload re-fetches, generated_at timestamp updates.
4. Sort each table column; click a row → detail drawer opens.
5. Export CSV from therapist + client tables → file downloads with all visible columns.
6. Verify funnel drop-off %s add up; confirm at-risk list matches users active 7–14d ago.
7. Check mobile (411px) — sections stack, tables scroll horizontally, headings remain legible.