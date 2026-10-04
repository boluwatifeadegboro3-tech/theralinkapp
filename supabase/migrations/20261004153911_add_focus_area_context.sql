-- Free-text context the person gave when a focus area needed clarification
-- before Today's Focus could generate specific (non-generic) steps for it.
alter table public.profiles
  add column if not exists focus_area_context jsonb not null default '{}'::jsonb;
