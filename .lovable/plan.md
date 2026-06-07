## What we're building

Every day, an AI generates a short personalized "Today's plan" — 3 to 4 concrete steps drawn from existing companions, tools, skills, journal prompts, and the evening ritual — picked specifically for what the user is going through right now.

Day 1 (still onboarding): keep the existing first-day Journey pill exactly as it is.
Day 2 onward: replace the Journey pill with a new **Today's plan** card driven by AI.

## How it works

### 1. New edge function: `generate-daily-plan`

Inputs gathered server-side from the user's data:
- Focus areas (ids + nickname) from `profiles` / `user_focus_areas`
- Last 7 days of `check_ins` (mood, stress, feeling_tags, reflection_text)
- Last 5 journal entries (reflection / free text)
- Last 30 days of `user_tool_entries` (so it doesn't repeat what they just did)

Calls Lovable AI (`google/gemini-3-flash-preview`) with a strict system prompt: clinical, plain English, no hustle language, physiological focus. Constrained JSON output:

```ts
{
  themeLine: string,           // one sentence summarising why this plan today
  steps: Array<{
    kind: 'skill' | 'tool' | 'companion' | 'journal' | 'ritual' | 'check-in',
    title: string,             // short, plain English
    why: string,               // 1 sentence connecting it to their state
    route: string              // constrained to known routes
  }>  // length 3-4
}
```

Routes are constrained to an allow-list the function knows about: `/check-in`, `/moments/ground`, `/moments/overwhelmed`, `/moments/anger`, `/moments/grief`, `/moments/far-away`, `/moments/spiralling`, `/emergency-calm`, `/tools`, `/tools/cold-reset`, `/tools/tipp`, `/ritual/evening`, `/journal?compose=1`, `/skill-library`, `/companions/:id` (function picks from a known companion id list), `/tracks`. Anything off-list is dropped and re-prompted once.

### 2. New table: `daily_plans`

```sql
create table public.daily_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_date date not null,            -- user's local date
  generated_at timestamptz not null default now(),
  theme_line text not null,
  steps jsonb not null,               -- [{kind,title,why,route,done_at?}]
  refresh_count int not null default 0,
  unique (user_id, plan_date)
);
```
With grants + RLS (`auth.uid() = user_id` for select/insert/update). One row per user per day; `refresh_count` rate-limits on-demand refreshes (max 3/day).

### 3. New hook: `useDailyPlan`

- On dashboard mount, fetch today's row.
- If missing, call `generate-daily-plan` once and insert.
- Exposes `{ plan, loading, refresh(), toggleStep(index) }`.
- `toggleStep` writes a `done_at` timestamp into the step inside `steps` jsonb (manual tick).
- Auto-tick: in parallel, watch `user_tool_entries` and `check_ins` from today — if a row matches the step's `kind`/route, mark `done_at` automatically.

### 4. New component: `TodaysPlanCard` (replaces JourneyPill from day 2)

Renders the AI's `themeLine` and a checklist of steps with:
- A "why this" line under each step
- Direct link to the step's route (same auto-tick on visit/complete behaviour as today's Journey)
- A checkbox for manual tick
- A small "Refresh plan" button (disabled after 3 uses)

### 5. Dashboard wiring

In `src/pages/Dashboard.tsx`:
- Compute `daysSinceSignup` from `profiles.created_at`.
- If `daysSinceSignup < 1` → render the existing `<JourneyPill />`.
- Else → render `<TodaysPlanCard />`.

Out of scope: changing existing companions/tools/skills, redesigning the dashboard, the therapist portal, push notifications for the plan.

### Files

- New: `supabase/functions/generate-daily-plan/index.ts`
- New migration: `daily_plans` table + RLS + grants
- New: `src/hooks/useDailyPlan.ts`
- New: `src/components/dashboard/TodaysPlanCard.tsx`
- Edit: `src/pages/Dashboard.tsx` (switch between JourneyPill and TodaysPlanCard based on day)
