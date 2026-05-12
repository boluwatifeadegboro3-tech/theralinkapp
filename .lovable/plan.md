Phase 1 (check-in rebuild) is shipped. Next up is Phase 3 — broadening what Theralink supports — because it feeds every later phase (adaptive prompts, companions, tracks, digest framing).

## What this phase delivers

Replace the anxiety/depression framing with **8 life-experience groups** the user defined, written in plain human language, and wire them through onboarding, check-in, tools, and the therapist view.

### 1. Taxonomy (already drafted in `src/lib/lifeExperiences.ts`)

8 groups, ~40 experiences total:
- Daily life and self
- Relationships
- Loss and change
- Identity and meaning
- Work and money
- Trauma and past
- Parenthood
- Big life moments

Seed these into a new `life_experience_categories` table (id, group_key, group_label, experience_key, experience_label, description, sort_order) so they're queryable and joinable. `profiles.life_experiences` (jsonb, already added in Phase 1 migration) stores the user's selected `experience_key`s.

### 2. Onboarding — full integration

Replace the "what brings you here" step in client onboarding with a grouped multi-select using the new taxonomy. Existing clients get a one-time soft prompt on next login ("Theralink now understands more of life — want to update what you're here for?"), dismissible, never blocking.

### 3. Adaptive check-in prompts driven by categories

Extend `src/lib/checkin/adaptivePrompts.ts` so prompts filter by selected experiences. Examples:
- `loss_grief_recent` → "What's been coming up about [them] today?"
- `relationships_breakup` → "Is there something from the relationship still sitting with you?"
- `work_burnout` → "What's draining you most this week?"

Category-aware prompts rank above generic time-of-day prompts when relevance is high.

### 4. Companions & tracks filtered by category

`Companions.tsx` (Phase 2 page) and the existing tools hub gain a `category_tags text[]` field per item. The library filters/sorts by the user's selected experiences first, generic content second. Each of the ~40 experiences gets at least one seeded entry (audio, 2-min video stub, or "things to read when…" article) and a guided track stub so nothing feels empty.

### 5. Peer circles per experience

Each experience gets a circle template (A/B/C instance labelling as per existing memory). Circles only appear in the client's discovery if they've selected that experience. Moderator assignment stays manual.

### 6. Therapist digest framing

`generate-pre-session-digest` (Phase 4) will reference experiences in natural language — "Anna is here for a friendship that's ended and ageing parents" — not "Anna has anxiety". The digest prompt template gets the client's selected experiences as context.

## Database changes

```sql
create table life_experience_categories (
  id uuid primary key default gen_random_uuid(),
  group_key text not null,
  group_label text not null,
  experience_key text not null unique,
  experience_label text not null,
  description text,
  sort_order int not null default 0,
  created_at timestamptz default now()
);
-- RLS: readable by all authenticated users, writable only by admins

alter table companions add column if not exists category_tags text[] default '{}';
alter table guided_tracks add column if not exists category_tags text[] default '{}';
alter table peer_circles add column if not exists experience_key text;

create index on companions using gin(category_tags);
create index on guided_tracks using gin(category_tags);
```

Seed insert: ~40 rows from `src/lib/lifeExperiences.ts`.

## Files to change

- New: `src/components/onboarding/LifeExperienceStep.tsx` (grouped multi-select)
- Edit: client onboarding flow to use new step
- Edit: `src/lib/checkin/adaptivePrompts.ts` — add category-keyed prompts + ranking
- Edit: tools/companions/tracks pages — category filter chip row, "for you" section
- New: `src/components/profile/UpdateExperiencesPrompt.tsx` — soft retrofit nudge
- Migration + seed for the new table and tags

## Order within this phase

1. Migration + seed taxonomy table
2. Update onboarding step + retrofit prompt
3. Wire adaptive prompts to categories
4. Tag existing tools/tracks/companions and add filtering UI
5. Peer circle templates per experience

After Phase 3 ships, continue straight into Phase 2 (between-sessions: adaptive Dashboard hero, Companions page, Memory page, gentle ritual, upgraded I'm Spiraling), then Phase 4 (therapist intelligence layer).

No billing, RLS posture, Quiet Mode, or messaging-boundary logic is touched.