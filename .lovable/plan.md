## Goal

Two changes:
1. **Privacy guarantee** — clients can never see their own demographic fields (age range, therapy type, region) anywhere in the app after onboarding completes.
2. **Admin Insights tab** — a new admin/moderation page showing only **aggregated, anonymized** demographic + check-in data (counts and percentages), never individual records.

## Part 1 — Hide demographics from clients post-onboarding

**`src/pages/Profile.tsx`**
- Remove the entire "Demographics (optional)" `CollapsibleSection` (the Age range, Therapy type, Region selects).
- Remove the related state (`ageRange`, `therapyType`) and the `age_range` / `support_preference` fields from the profile-update payload, so the client UI never reads or writes them.
- Keep `country` only inside the existing Location & Timezone section (it is also used for timezone). To honor "never displayed back," remove the Region dropdown from Profile entirely; if `country` is needed for region, it stays internal and is set during onboarding only.

**Onboarding (`src/pages/Onboarding.tsx`)** — unchanged. Demographics are still collected once on Step 5 with the existing privacy copy.

**Result:** after onboarding, demographics live silently in the database. No screen surfaces them back to the client.

## Part 2 — Admin "Insights" tab (anonymized aggregates only)

### Database

New SECURITY DEFINER function, callable only by `admin` or `moderator`, that returns aggregate rows (no user_id, no row-level data). Small buckets (<5) are suppressed and reported as "<5" to prevent re-identification.

```sql
create or replace function public.get_demographic_aggregates(
  p_start timestamptz default now() - interval '90 days',
  p_end   timestamptz default now()
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  result jsonb;
begin
  if not (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'moderator')) then
    raise exception 'Unauthorized';
  end if;

  select jsonb_build_object(
    'total_checkins', (select count(*) from check_in_metadata where created_at between p_start and p_end),
    'by_region',       (select jsonb_agg(jsonb_build_object('key', region,       'count', case when c<5 then null else c end, 'suppressed', c<5)) from (select region,       count(*) c from check_in_metadata where created_at between p_start and p_end group by region) s),
    'by_age_range',    (select jsonb_agg(jsonb_build_object('key', age_range,    'count', case when c<5 then null else c end, 'suppressed', c<5)) from (select age_range,    count(*) c from check_in_metadata where created_at between p_start and p_end group by age_range) s),
    'by_therapy_type', (select jsonb_agg(jsonb_build_object('key', therapy_type, 'count', case when c<5 then null else c end, 'suppressed', c<5)) from (select therapy_type, count(*) c from check_in_metadata where created_at between p_start and p_end group by therapy_type) s),
    'by_track_focus',  (select jsonb_agg(jsonb_build_object('key', track_focus,  'count', case when c<5 then null else c end, 'suppressed', c<5)) from (select track_focus,  count(*) c from check_in_metadata where created_at between p_start and p_end group by track_focus) s),
    'avg_mood_by_region',   (select jsonb_agg(jsonb_build_object('region', region, 'avg_mood', round(avg(ci.mood_int)::numeric, 2), 'n', case when count(*)<5 then null else count(*) end)) from check_in_metadata m join check_ins ci on ci.id=m.checkin_id where m.created_at between p_start and p_end group by region),
    'onboarding_demographics', jsonb_build_object(
      'by_age_range',    (select jsonb_agg(jsonb_build_object('key', age_range,           'count', case when c<5 then null else c end, 'suppressed', c<5)) from (select age_range, count(*) c from profiles where age_range is not null group by age_range) s),
      'by_region',       (select jsonb_agg(jsonb_build_object('key', country,             'count', case when c<5 then null else c end, 'suppressed', c<5)) from (select country, count(*) c from profiles where country is not null group by country) s),
      'by_therapy_type', (select jsonb_agg(jsonb_build_object('key', support_preference,  'count', case when c<5 then null else c end, 'suppressed', c<5)) from (select support_preference, count(*) c from profiles where support_preference is not null group by support_preference) s)
    )
  ) into result;

  return result;
end; $$;
```

### Frontend

**New file** `src/components/admin/DemographicInsightsTab.tsx`
- Date-range picker (default last 90 days).
- Calls `supabase.rpc('get_demographic_aggregates', { p_start, p_end })`.
- Renders breakdown cards (region, age range, therapy type, track focus) as horizontal bar lists with counts + percentages.
- Renders avg mood by region as a small bar chart (reuses existing chart components).
- Suppressed buckets (<5) display "<5 — hidden for privacy".
- Top of the page: clear notice "Aggregated data only. No individual client records are accessible from this view."

**`src/pages/Admin.tsx`** — add a new `<TabsTrigger value="insights">Insights</TabsTrigger>` and `<TabsContent value="insights"><DemographicInsightsTab /></TabsContent>`. Visible to admins (existing tab gating already restricts the page).

**Moderator access:** the function permits moderator role, so the Moderator console gets the same component embedded as a small "Community Insights" card (`src/pages/Moderator.tsx`) — read-only, same aggregates.

## Files touched

- `src/pages/Profile.tsx` — remove demographics section + related state/payload fields
- `supabase/migrations/<new>.sql` — `get_demographic_aggregates` function
- `src/components/admin/DemographicInsightsTab.tsx` — new
- `src/components/admin/index.ts` — export new tab
- `src/pages/Admin.tsx` — add Insights tab
- `src/pages/Moderator.tsx` — embed insights card

## Privacy guarantees

- No client-facing screen reads `age_range`, `support_preference`, or displays `country` as "Region".
- Admin/moderator view never queries individual rows — only the aggregate RPC.
- Bucket counts <5 are suppressed in SQL before leaving the database.
- Function is SECURITY DEFINER with explicit role check.
