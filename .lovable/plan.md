# Today's Focus — Personalized + AI-Driven

## Goals
1. Always reflect what the user is actually going through (recent check-ins, mood, stress, tags, risk flags, focus areas) — not a generic rotation.
2. Change every day, never repeats within a rolling window.
3. CTA varies — sometimes journal, sometimes a 2-min reset, grounding, evening ritual, AI companion, or simply "Mark as done".
4. Replace the sparkles icon with the TheraLink logo.

## Plan

### 1. New edge function: `generate-todays-focus`
- Inputs (from caller): userId, today's date.
- Server reads: last 7 days of `check_ins` (mood, stress, feeling_tags, reflection), recent journal titles, risk flags, focus_areas, hasRiskFlag.
- Calls Lovable AI (Gemini) with a clinical-style system prompt:
  - "You are a therapist generating ONE short daily intervention (~25 words) for a client based on their recent state. Output JSON: { category, title, prompt, ctaLabel, ctaRoute }."
  - Allowed `ctaRoute` values: `/journal/new`, `/emergency-calm`, `/moments/ground`, `/moments/spiralling`, `/ritual/evening`, `/companions`, `/check-in`, or `none` (just acknowledgement).
  - Categories from existing taxonomy in `todaysFocusLibrary.ts`.
  - Must not repeat any of the last 10 focus titles (passed in from client history).
- Caches result per (user, date) in a new `daily_focus` table so it's stable through the day and cheap.

### 2. New table `public.daily_focus`
Columns: `id`, `user_id`, `focus_date` (date), `category`, `title`, `prompt`, `cta_label`, `cta_route`, `created_at`. Unique (user_id, focus_date). RLS: user can read/insert their own; service_role full.

### 3. Rewrite `useDailyFocus` hook
- Query `daily_focus` for today; if missing, call edge function which inserts and returns the row.
- Falls back to the existing curated library if the AI call fails (offline-safe).
- Returns same shape so card needs no API changes.

### 4. Update `DailyFocusCard`
- Replace `<Sparkles>` icon block with `<TheralinkLogo size="xs" />` inside the rounded square.
- CTA route honored as-is (no forced `/journal/new` prompt rewriting). When route is `none`, show a "Got it" button that just dismisses the action visually (no nav).
- If `ctaRoute === '/journal/new'`, still prefill `?prompt=` so journaling stays seeded.

### 5. Keep `todaysFocusLibrary.ts`
- Used only as the offline fallback pool and as the category whitelist for the AI prompt.

## Technical notes
- Migration adds `daily_focus` table with grants + RLS exactly as required for public-schema tables.
- Edge function uses `LOVABLE_API_KEY` (already configured) — no new secrets.
- History/dedupe: edge function reads the last 10 rows from `daily_focus` for that user and passes the titles to the LLM as "do not repeat".
- localStorage history key `tl_focus_history_v1` is no longer needed; can be left in place harmlessly.

## Files
- New: `supabase/functions/generate-todays-focus/index.ts`
- New migration: `daily_focus` table + RLS + grants
- Edit: `src/hooks/useDailyFocus.ts` (fetch from table/edge fn, fallback to library)
- Edit: `src/components/dashboard/DailyFocusCard.tsx` (TheraLink logo, handle `none` route)
- No changes to `Dashboard.tsx` or `todaysFocusLibrary.ts` structure
