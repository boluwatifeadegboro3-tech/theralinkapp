## Scope

Three connected problems:

1. Therapist "Rates & availability" section only exposes hourly rate + accepting toggle — it's missing the availability inputs the profile actually needs (session length, time zone, response time, session formats, availability window). Session length lives in the "Clinical practice" section and time zone / response time / session format aren't editable at all.
2. Submitting anything under "Verification" fails with `new row violates row-level security policy for table "therapist_credentials"`. Root cause verified in RLS: the INSERT policy requires `has_role(auth.uid(), 'therapist')`, but a therapist who has applied but not yet been approved doesn't have that role granted. The existing therapist just editing their profile can also hit this if their role row was never provisioned.
3. Client-facing `TherapistProfilePage.tsx` (route `/therapist/:id`) is too thin — one bio card, one focus-area card, one accreditation line. It needs a full premium redesign per spec.

Non-goals: no new therapist onboarding flow, no marketplace search change, no billing/subscription change, no reviews backend (leave placeholder for future).

---

## 1. Fix Verification RLS error

Change the INSERT policy on `therapist_credentials` so a therapist can insert their own review row without needing the `therapist` app_role. The `therapist_user_id = auth.uid()` check is already enough — role is separately enforced by the approval workflow.

Migration:
- Drop `Therapists can insert own credentials` and recreate as `WITH CHECK (auth.uid() = therapist_user_id)` (authenticated only).
- Same relaxation for `Therapists can update own credentials`: keep `status <> 'approved'` but drop the `has_role` check.
- Leave admin SELECT/UPDATE, self SELECT untouched.

No frontend change needed for the fix itself; the existing `submitVerification()` handler will succeed.

## 2. Restructure "Rates & availability" section

Edit `src/components/therapist/TherapistProfileView.tsx`:

- Move `session_length_minutes` out of "Clinical practice" and into "Rates & availability".
- Add these editable fields (all instant-save, non-sensitive, saved to `profiles`):
  - Session formats — multi-select chips: Online / In person / Hybrid → `public_session_format` (existing text column, extended to accept 'both'/'online'/'in_person').
  - Time zone — text input → new column `timezone` (add via migration if missing; check `profiles` first — likely already exists as `timezone`/`time_zone`).
  - Typical response time — select (within a few hours / same day / within 24h / within 48h) → `response_time_hours` (new column).
  - Weekly availability windows — simple day-of-week × morning/afternoon/evening grid → `availability_windows` jsonb (new column, structured as `{ mon: ['morning','evening'], ... }`).
- Keep Hourly rate, Currency, Accepting-new-clients toggle where they are.
- Extend `saveAvailability()` payload with the new fields.

Make edits feel instant: switch to on-change autosave with a debounced 600 ms write per field group, plus a small "Saved" chip that fades in after write (mirrors existing pattern in `useDraftAutosave`). Remove the manual "Save availability" button; keep an explicit save only for text-heavy sections (bio, welcome message) where debounced autosave is noisy.

## 3. Redesign client-facing Therapist Profile page

Rewrite `src/pages/TherapistProfilePage.tsx` as a section-stacked layout using the existing card/token system (Forest Green, 0.75rem radius, cream surfaces). Mobile-first, one column on mobile, two-column asymmetric (main 2fr / rail 1fr) from `lg:`.

Sections (in order, each its own component under `src/components/marketplace/profile/`):

- `ProfileHero` — photo, full name, professional title, verified badge, years of experience, city + country, session-format badges, accepting-new-clients pill, languages row, sticky "Request Connection" CTA on mobile.
- `AboutSection` — bio in readable prose column, max-width 65ch.
- `ExpertiseTags` — specialties as pill badges.
- `ApproachesTags` — modalities as outlined badges.
- `WorksWithTags` — client-type badges (Adults, Teens, Couples, …).
- `QualificationsList` — degrees / registrations / memberships / certifications / licences as a labeled list.
- `WhatToExpect` — short paragraph, quoted-style card.
- `TherapeuticStyle` — 3–5 style descriptors as chips + optional paragraph.
- `GoodFitIf` — bulleted "You may be a good fit if…" list.
- `SessionInfo` — session length, availability windows summary, time zone, typical response time, formats.
- `LanguagesSection` — full language list with flags fallback to text.
- `IntroVideo` — if `intro_video_url` present, embedded `<video>` or YouTube-style iframe with poster.
- `TrustIndicators` — verified credentials line, years of experience, registration body, "Avg response: X" (from `response_time_hours`), placeholders scaffolded but hidden for "sessions completed / clients helped".
- `RequestConnectionCard` — sticky-on-desktop rail with textarea + primary CTA + status states (active / pending).

Data source: extend `get_discoverable_therapists` RPC to return the new fields (`public_client_types`, `public_qualifications`, `public_what_to_expect`, `public_style_descriptors`, `public_good_fit_if`, `public_years_experience`, `public_city`, `public_country`, `response_time_hours`, `availability_windows`, `intro_video_url`, `public_session_format`). All are optional — the components render only when the therapist has filled them.

Add matching editors in `TherapistProfileView.tsx` (new "Fit & style" accordion section) so therapists can populate the new fields. All fields non-sensitive → instant save.

Future-ready scaffolding: leave dedicated named slots in the layout (`{/* reserved: reviews */}`, `{/* reserved: availability calendar */}`, `{/* reserved: booking */}`, `{/* reserved: insurance */}`, `{/* reserved: pricing */}`) with no visual output until backing data is added — no layout change needed later.

## 4. Instant-save behavior across the therapist profile

Wrap the profile setter in a small `useAutosave(field, value)` helper that:
- Skips first render.
- Debounces 600 ms per key group.
- Writes only the changed field via `supabase.from('profiles').update({ [k]: v }).eq('id', user.id)`.
- Surfaces a per-section "Saved just now" line + toast on failure.

Applies to: public identity, clinical practice, rates & availability, fit & style. Verification section still uses the explicit "Submit for review" flow (unchanged).

---

## Technical details

Database migration (single migration):
- `ALTER POLICY` replacements for `therapist_credentials` INSERT / UPDATE (drop role check).
- `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS` for: `availability_windows jsonb`, `response_time_hours int`, `public_client_types text[]`, `public_qualifications text[]`, `public_what_to_expect text`, `public_style_descriptors text[]`, `public_good_fit_if text[]`, `public_years_experience int`, `public_city text`, `public_country text` (only if not already present — probe first via `supabase--read_query`).
- `CREATE OR REPLACE FUNCTION get_discoverable_therapists` to include the new columns (keep existing signature and callers intact).
- GRANTs: no new tables, so profile grants already cover this. `therapist_credentials` grants already exist.

Files touched:
- `supabase/migrations/<new>.sql`
- `src/components/therapist/TherapistProfileView.tsx` (restructure sections + autosave + new fit/style section)
- `src/pages/TherapistProfilePage.tsx` (rewrite as composed layout)
- `src/components/marketplace/profile/*` (new files, one per section listed above)
- `src/hooks/useProfileAutosave.ts` (new small helper)
- `src/components/findSupport/TherapistDiscoveryPanel.tsx` — extend `DiscoverableTherapist` type only (no UI change to search cards)

Out of scope for this pass: therapist search-card visual changes, reviews table, booking calendar, insurance, pricing tiers.
