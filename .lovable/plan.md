## 1. Restore the previous menu options

Update `src/components/dashboard/DashboardHeader.tsx` to bring back the richer dropdown that existed before the recent simplification. The hamburger menu trigger stays as-is, but the `DropdownMenuContent` will include:

- **Apply as a therapist** → `/become-therapist` (with `UserPlus` icon)
- **Console section** (only when role grants access):
  - **Therapist portal** → `/therapist` (therapist or admin)
  - **Moderation** → `/moderator` (moderator or admin)
  - **Admin** → `/admin` (admin)
- Separator
- **Profile** → `/profile`
- **Settings** → `/profile`
- **Find a therapist** → `/therapists`
- Separator
- **Sign out** action

The avatar/initials circle stays removed (per the most recent change). Only the menu icon button remains on the right side of the header.

## 2. Thera AI — structured programs on demand

When a user expresses they want to "tackle", "work on", "build a program for", or "follow a plan for" a specific issue (anxiety, sleep, overthinking, burnout, etc.), Thera should be able to respond with a structured multi-week mini-program rather than only conversational support.

Update `supabase/functions/support-chat/index.ts` system prompt with a new section:

> **Structured programs (when asked)**
> If the user explicitly asks for a plan, program, structure, "help me tackle X", "where do I start with Y", or wants a step-by-step path, respond with a clear structured program. Format:
> - **Program title** (e.g. "4-week anxiety reset")
> - **Goal** — one sentence
> - **Week 1 / Week 2 / …** — each with 2–3 concrete daily practices, the relevant TheraLink tool or track to use, and a brief check-in question
> - **How to know it's working** — 1–2 simple signals
> Keep it grounded, never clinical-diagnostic. Always close by asking if they want to adjust the pace or focus.
> Default to conversational mode otherwise — only switch to program mode when clearly requested.

No schema or model change needed — this is a prompt-only update so structured programs surface naturally inside the existing chat.

## 3. Timestamped, anonymizable check-in metadata

Goal: every check-in is stored with timestamp + anonymized demographic context (no names, no user-identifying free text) so aggregate patterns can be analyzed safely.

**Database migration:**

Add a new table `check_in_metadata` keyed to `check_ins.id`:

| Column | Type | Notes |
|---|---|---|
| `id` | uuid pk | |
| `checkin_id` | uuid → check_ins(id) on delete cascade, unique | |
| `created_at` | timestamptz default now() | timestamp of check-in event |
| `region` | text | derived from `profiles.country` at insert time |
| `age_range` | text | bucketed: `under_18`, `18_24`, `25_34`, `35_44`, `45_54`, `55_plus`, `unknown` |
| `therapy_type` | text | derived from `profiles.support_preference` / `intent_role` (e.g. `self_guided`, `with_therapist`, `unknown`) |
| `track_focus` | text | optional — current track or `support_goals[0]` if available |

- Add `date_of_birth` (date) **or** `age_range` (text) column to `profiles` if not already present, so age bucket can be computed. Inspection shows `profiles` has no age column — add `age_range text` (user can set during onboarding/profile; nullable).
- Enable RLS on `check_in_metadata`. Policies:
  - Users can SELECT only their own rows (via join on `check_ins.user_id = auth.uid()`)
  - INSERT allowed for the row owner only
  - No name, email, or nickname is ever copied into this table

**Trigger:**

Create an `AFTER INSERT` trigger on `check_ins` that populates `check_in_metadata` automatically using the user's `profiles` row. This guarantees every check-in is timestamped and anonymously tagged, with no client-side code change required.

**Profile UI:**

Add a small "Demographics (optional, used for anonymous insights only)" section to `/profile` letting users set:
- Age range (select)
- Region (already collected as country)
- Therapy type (select: self-guided / working with a therapist / both)

Copy clearly states this data is anonymized and never linked to identity outside their own account.

## 4. Adjust the licence/experience fields (second screenshot)

In `src/pages/TherapistSignup.tsx` around lines 597–607:

- **Years Experience** input: switch to a controlled value that strips leading zeros (so "02" displays as "2"). Add `inputMode="numeric"` and remove leading zeros on blur.
- Match both inputs visually: same height, padding, and rounded pill style so the date and number fields look like a matched pair (currently the number input renders narrower with different vertical alignment in mobile webkit). Apply `className="h-11 rounded-full px-4 text-base"` to both, plus `text-center` for consistency with the date display.
- Add a small helper line under the row: "Years of professional practice since licensure."

## Technical summary

| Area | Files |
|---|---|
| Menu restore | `src/components/dashboard/DashboardHeader.tsx` |
| Thera programs | `supabase/functions/support-chat/index.ts` (prompt only) |
| Anonymized metadata | New migration: `check_in_metadata` table + RLS + trigger; `profiles.age_range` column; `src/pages/Profile` (or settings section) for demographics inputs |
| Licence/experience UI | `src/pages/TherapistSignup.tsx` |

No new secrets required. No breaking changes to existing check-in flow — the trigger handles metadata insertion server-side.
