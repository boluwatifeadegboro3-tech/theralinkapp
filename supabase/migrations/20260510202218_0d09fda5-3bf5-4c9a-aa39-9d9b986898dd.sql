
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

  with therapist_ids as (
    select distinct user_id from user_roles where role = 'therapist'
    union
    select distinct user_id from therapist_applications where status = 'approved'
  ),
  apps as (
    select distinct on (user_id) user_id, status, full_name, submitted_at
    from therapist_applications order by user_id, submitted_at desc
  ),
  client_counts as (
    select therapist_user_id, count(*)::int as n from therapist_clients group by therapist_user_id
  ),
  checkin_stats as (
    select user_id, count(*)::int as n, max(created_at) as last_checkin from check_ins group by user_id
  ),
  therapist_link as (
    select distinct on (client_user_id) client_user_id, therapist_user_id
    from therapist_clients where client_user_id is not null
    order by client_user_id, connected_at desc
  ),
  stats as (
    select jsonb_build_object(
      'therapists_total', (select count(*) from therapist_ids),
      'therapists_onboarded', (select count(*) from apps where status = 'approved'),
      'therapists_with_clients', (select count(distinct therapist_user_id) from therapist_clients),
      'therapists_active_7d', (select count(*) from profiles p join therapist_ids t on t.user_id = p.id where p.last_active_at >= now() - interval '7 days'),
      'clients_invited_total', (select count(*) from therapist_clients),
      'clients_onboarded', (select count(*) from profiles p where p.onboarding_completed = true and not exists (select 1 from user_roles ur where ur.user_id = p.id and ur.role in ('therapist','admin','moderator'))),
      'clients_with_checkin', (select count(distinct user_id) from check_ins),
      'checkins_this_week', (select count(*) from check_ins where created_at >= now() - interval '7 days'),
      'session_digests_viewed_week', (select count(*) from audit_logs where operation = 'THERAPIST_VIEW_SESSION_WINDOW' and accessed_at >= now() - interval '7 days')
    ) as s
  ),
  therapists as (
    select coalesce(jsonb_agg(row_to_json(r) order by r.last_active_at desc nulls last), '[]'::jsonb) as t
    from (
      select p.id, p.email, p.nickname, coalesce(a.full_name, p.nickname) as full_name,
             p.created_at as signup_date,
             (a.status = 'approved') as onboarded,
             coalesce(cc.n, 0) as clients_invited,
             p.last_active_at
      from therapist_ids ti
      join profiles p on p.id = ti.user_id
      left join apps a on a.user_id = ti.user_id
      left join client_counts cc on cc.therapist_user_id = ti.user_id
    ) r
  ),
  clients as (
    select coalesce(jsonb_agg(row_to_json(r) order by r.last_checkin desc nulls last), '[]'::jsonb) as c
    from (
      select p.id, p.email, p.nickname as full_name,
             tp.email as therapist_email,
             p.created_at as signup_date,
             p.onboarding_completed,
             coalesce(cs.n, 0) as total_checkins,
             cs.last_checkin,
             p.last_active_at
      from profiles p
      left join therapist_link tl on tl.client_user_id = p.id
      left join profiles tp on tp.id = tl.therapist_user_id
      left join checkin_stats cs on cs.user_id = p.id
      where not exists (select 1 from therapist_ids ti where ti.user_id = p.id)
        and not exists (select 1 from user_roles ur where ur.user_id = p.id and ur.role in ('admin','moderator'))
    ) r
  )
  select jsonb_build_object(
    'stats', (select s from stats),
    'therapists', (select t from therapists),
    'clients', (select c from clients),
    'generated_at', now()
  ) into result;

  return result;
end;
$$;

revoke all on function public.founder_dashboard_data() from public;
grant execute on function public.founder_dashboard_data() to authenticated;
