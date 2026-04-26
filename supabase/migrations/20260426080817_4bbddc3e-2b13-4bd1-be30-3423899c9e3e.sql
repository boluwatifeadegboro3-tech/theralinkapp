create or replace function public.get_demographic_aggregates(
  p_start timestamptz default now() - interval '90 days',
  p_end   timestamptz default now()
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not (public.has_role(auth.uid(), 'admin'::app_role) or public.has_role(auth.uid(), 'moderator'::app_role)) then
    raise exception 'Unauthorized: admin or moderator role required';
  end if;

  select jsonb_build_object(
    'range_start', p_start,
    'range_end', p_end,
    'total_checkins', (select count(*) from public.check_in_metadata where created_at between p_start and p_end),
    'by_region', coalesce((
      select jsonb_agg(jsonb_build_object(
        'key', region,
        'count', case when c < 5 then null else c end,
        'suppressed', c < 5
      ))
      from (select region, count(*)::int as c from public.check_in_metadata where created_at between p_start and p_end group by region) s
    ), '[]'::jsonb),
    'by_age_range', coalesce((
      select jsonb_agg(jsonb_build_object(
        'key', age_range,
        'count', case when c < 5 then null else c end,
        'suppressed', c < 5
      ))
      from (select age_range, count(*)::int as c from public.check_in_metadata where created_at between p_start and p_end group by age_range) s
    ), '[]'::jsonb),
    'by_therapy_type', coalesce((
      select jsonb_agg(jsonb_build_object(
        'key', therapy_type,
        'count', case when c < 5 then null else c end,
        'suppressed', c < 5
      ))
      from (select therapy_type, count(*)::int as c from public.check_in_metadata where created_at between p_start and p_end group by therapy_type) s
    ), '[]'::jsonb),
    'by_track_focus', coalesce((
      select jsonb_agg(jsonb_build_object(
        'key', track_focus,
        'count', case when c < 5 then null else c end,
        'suppressed', c < 5
      ))
      from (select track_focus, count(*)::int as c from public.check_in_metadata where created_at between p_start and p_end group by track_focus) s
    ), '[]'::jsonb),
    'avg_mood_by_region', coalesce((
      select jsonb_agg(jsonb_build_object(
        'region', region,
        'avg_mood', case when n < 5 then null else avg_mood end,
        'n', case when n < 5 then null else n end,
        'suppressed', n < 5
      ))
      from (
        select m.region,
               round(avg(ci.mood_int)::numeric, 2) as avg_mood,
               count(*)::int as n
        from public.check_in_metadata m
        join public.check_ins ci on ci.id = m.checkin_id
        where m.created_at between p_start and p_end
        group by m.region
      ) s
    ), '[]'::jsonb),
    'onboarding_demographics', jsonb_build_object(
      'by_age_range', coalesce((
        select jsonb_agg(jsonb_build_object('key', age_range, 'count', case when c < 5 then null else c end, 'suppressed', c < 5))
        from (select age_range, count(*)::int as c from public.profiles where age_range is not null group by age_range) s
      ), '[]'::jsonb),
      'by_region', coalesce((
        select jsonb_agg(jsonb_build_object('key', country, 'count', case when c < 5 then null else c end, 'suppressed', c < 5))
        from (select country, count(*)::int as c from public.profiles where country is not null group by country) s
      ), '[]'::jsonb),
      'by_therapy_type', coalesce((
        select jsonb_agg(jsonb_build_object('key', support_preference, 'count', case when c < 5 then null else c end, 'suppressed', c < 5))
        from (select support_preference, count(*)::int as c from public.profiles where support_preference is not null group by support_preference) s
      ), '[]'::jsonb)
    )
  ) into result;

  return result;
end;
$$;