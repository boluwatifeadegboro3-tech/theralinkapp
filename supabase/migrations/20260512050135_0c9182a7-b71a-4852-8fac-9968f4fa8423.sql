
create table if not exists public.life_experience_categories (
  id uuid primary key default gen_random_uuid(),
  group_key text not null,
  group_label text not null,
  experience_key text not null unique,
  experience_label text not null,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.life_experience_categories enable row level security;

create policy "Authenticated can read taxonomy"
on public.life_experience_categories for select
to authenticated using (true);

create policy "Admins can manage taxonomy"
on public.life_experience_categories for all
to authenticated
using (public.has_role(auth.uid(), 'admin'))
with check (public.has_role(auth.uid(), 'admin'));

alter table public.tracks add column if not exists category_tags text[] not null default '{}';
create index if not exists idx_tracks_category_tags on public.tracks using gin(category_tags);

alter table public.circles add column if not exists experience_key text;
create index if not exists idx_circles_experience_key on public.circles(experience_key);

-- Seed taxonomy
insert into public.life_experience_categories (group_key, group_label, experience_key, experience_label, sort_order) values
('daily_life_and_self','Daily life and self','stress_wont_switch_off','Stress that won''t switch off',10),
('daily_life_and_self','Daily life and self','sleep_stopped_working','Sleep that''s stopped working',20),
('daily_life_and_self','Daily life and self','feeling_stuck_or_numb','Feeling stuck or numb',30),
('daily_life_and_self','Daily life and self','not_feeling_like_myself','Not feeling like myself',40),
('daily_life_and_self','Daily life and self','burnout','Burnout',50),
('daily_life_and_self','Daily life and self','anger','Anger I don''t know what to do with',60),
('relationships','Relationships','friendship_ending','A friendship that''s ended or is fading',10),
('relationships','Relationships','unsure_about_partner','A partner I''m not sure about',20),
('relationships','Relationships','breakup_or_divorce','A breakup or divorce',30),
('relationships','Relationships','newly_single','Being newly single',40),
('relationships','Relationships','family_conflict','Conflict with family',50),
('relationships','Relationships','caring_for_someone','Caring for someone who''s struggling',60),
('loss_and_change','Loss and change','grief','Grief — recent or old',10),
('loss_and_change','Loss and change','pregnancy_loss','A miscarriage or pregnancy loss',20),
('loss_and_change','Loss and change','a_diagnosis','A diagnosis (mine or someone I love)',30),
('loss_and_change','Loss and change','parent_ageing_or_dying','A parent ageing or dying',40),
('loss_and_change','Loss and change','friend_who_passed','A friend who passed',50),
('loss_and_change','Loss and change','leaving_home','Leaving home',60),
('identity_and_meaning','Identity and meaning','sexuality_or_gender','Questioning sexuality or gender',10),
('identity_and_meaning','Identity and meaning','faith_shift','A faith crisis or shift',20),
('identity_and_meaning','Identity and meaning','lost_about_direction','Feeling lost about what to do with my life',30),
('identity_and_meaning','Identity and meaning','imposter_syndrome','Imposter syndrome',40),
('identity_and_meaning','Identity and meaning','body_image','Body image',50),
('identity_and_meaning','Identity and meaning','coming_to_terms','Coming to terms with my past',60),
('work_and_money','Work and money','toxic_workplace','A toxic workplace',10),
('work_and_money','Work and money','job_loss_or_change','Job loss or career change',20),
('work_and_money','Work and money','money_stress','Money stress',30),
('work_and_money','Work and money','trapped_in_work','Feeling trapped in my work',40),
('trauma_and_past','Trauma and past','childhood_still_affects','Childhood that still affects me',10),
('trauma_and_past','Trauma and past','specific_event_unhealed','A specific event that hasn''t healed',20),
('trauma_and_past','Trauma and past','repeating_patterns','Patterns I keep repeating',30),
('trauma_and_past','Trauma and past','never_told_anyone','Things I''ve never told anyone',40),
('parenthood','Parenthood','new_baby','A new baby and the weight of it',10),
('parenthood','Parenthood','losing_touch_with_teenager','A teenager I''m losing touch with',20),
('parenthood','Parenthood','parenting_through_healing','Parenting through my own healing',30),
('big_life_moments','Big life moments','move_country_or_city','A move to a new country or city',10),
('big_life_moments','Big life moments','new_chapter_unready','A new chapter I''m not ready for',20),
('big_life_moments','Big life moments','annual_anniversary','An anniversary that hits every year',30)
on conflict (experience_key) do nothing;
