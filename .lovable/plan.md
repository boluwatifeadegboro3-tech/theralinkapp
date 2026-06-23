## What I'll change

### 1. Fix the "Thera" chat hanging on the dashboard

In the screenshot the user sends "Hey" and Thera shows the typing dots forever. The most likely causes (after reading `useSupportChat` and `support-chat/index.ts`):

- The hook only flips `isLoading` off once the stream finishes. There is no timeout, so if the AI gateway returns nothing on the SSE stream (a known intermittent issue on free-tier models or when context-building is heavy), the assistant message stays empty and the dots spin indefinitely.
- The edge function awaits 8 parallel queries plus the AI call before any byte is written, and has no per-request timeout.
- The publishable-key fallback `Authorization` header makes `auth.getUser()` reject with 401 silently for anonymous sessions, but the hook surfaces an error toast — different bug.

Fixes:

- **Client (`src/hooks/useSupportChat.ts`):**
  - Add a 45-second stream-watchdog: if no chunk arrives, abort the request, show a "Thera is taking a moment, please try again" toast, and remove the empty assistant bubble.
  - Detect the empty-stream case (stream closed without any `delta.content`) and surface the same friendly fallback instead of leaving the bubble blank.
  - Skip the call entirely (with a clear toast) when there is no authenticated session — no more silent 401s.
- **Edge function (`support-chat/index.ts`):**
  - Wrap the AI gateway `fetch` in `AbortSignal.timeout(40_000)` and stream a `[DONE]` event if it aborts, so the client always closes cleanly.
  - Wrap each context-fetch query in its own try/catch (already partially done) — make sure one slow table can't block the AI call.

### 2. Expand the therapist Discovery profile step (step 7 of 9) and make it customizable

Today step 7 only collects: photo, display name, modality, bio, location, session format, accepting toggle. The copy explicitly says "extra details (qualifications, fees, languages, availability) can be added later from Settings" — the user wants those moved **into** onboarding.

Update `src/pages/TherapistIntake.tsx` step 7 ("Your Discovery profile") to include, in this order:

1. Profile photo *
2. Public display name *
3. Pronouns (optional, free-text — new field, persists to existing `public_pronouns` column if present, otherwise added via migration)
4. Professional title / modality *
5. Short bio * (keep 280 cap)
6. Location *
7. Session format * (in person / online / both)
8. **Languages I work in *** (chip multi-select, default English, "+ add language" free-text input for custom languages → `public_languages`)
9. **Accreditation body *** (e.g. BACP, UKCP, BPS, HCPC, Other) and **registration number *** + "Show publicly" toggle → `accreditation_body`, `accreditation_number`, `discoverable_show_accreditation`
10. **Qualifications** (free-text chips, e.g. "MSc Counselling Psychology") → new `public_qualifications text[]`
11. **Years of experience** (number) → new `public_years_experience int`
12. **Session fee** (currency dropdown + amount + "Sliding scale available" toggle) → new `public_fee_amount numeric`, `public_fee_currency text`, `public_sliding_scale boolean`
13. **Availability** (chip multi-select: Weekday mornings, Weekday afternoons, Weekday evenings, Weekends) → new `public_availability text[]`
14. Currently accepting new clients (existing switch)

All new fields are saved in the existing `handleSubmit` payload alongside the other `public_*` fields. Validation only requires the items marked `*`; the rest are optional but visible so therapists can fill them at onboarding instead of hunting in Settings. The Discoverability section in Settings keeps the same fields so they can still be edited later.

Update the step-7 description from "extra details (qualifications, fees, languages, availability) can be added later from Settings" to "Fill in everything that matters to clients — you can refine it any time from Settings."

A migration will add the new optional columns to `public.profiles`:
- `public_pronouns text`
- `public_qualifications text[] default '{}'`
- `public_years_experience int`
- `public_fee_amount numeric`
- `public_fee_currency text`
- `public_sliding_scale boolean default false`
- `public_availability text[] default '{}'`

Then mirror the same fields in `src/components/settings/DiscoverabilitySection.tsx` and surface them on `TherapistProfilePage` so the public Find-a-Therapist card actually shows them.

### 3. "Today's Focus" when the user hasn't picked any focus area (or only custom ones)

Both `useTodaysFocus` and `useDailyFocus` already have fallbacks, but the messages are generic. I'll make them feel right for someone who hasn't told us anything yet:

- In `useDailyFocus`, when `ids.length === 0 && customEntries.length === 0`, bias the offline-fallback pool toward an "Orientation" set of focus cards (one per time-of-day) that nudge them gently to a 2-minute check-in / a single-line journal / an evening wind-down — never something that requires a focus area to make sense. Add a small pool of these to `src/lib/todaysFocusLibrary.ts` tagged `category: 'self_compassion'`.
- When the user has **only custom** focus areas (no preset matches in `FOCUS_AREA_MAP`), pass the raw custom text into the edge-function body (`customAreas`) so the AI focus is generated from their own words; if the edge function isn't reachable, fall back to a generic "Today's Focus" card whose title quotes their first custom area verbatim ("Sitting with: <their words>") and routes to `/journal/new` with that phrase prefilled.
- Add a clarifying microcopy line under the card on the dashboard: *"Personalised once you set focus areas — open Settings → Focus areas to tailor this."* (only when `ids.length === 0 && customEntries.length === 0`).

## Technical details

- New columns added via one `supabase--migration` call. No RLS changes needed (existing `profiles` RLS already covers `public_*` columns).
- Step-7 validation in `TherapistIntake.tsx` keeps the same `listingValid` gating — new fields are optional so existing therapists already past step 7 aren't blocked.
- The chat watchdog uses a `setTimeout` reset on every chunk arrival in `useSupportChat`, cleared on success/error.
- `support-chat/index.ts` adds `AbortSignal.timeout(40_000)` on the gateway fetch; on `AbortError` it returns a plain SSE `data: {"choices":[{"delta":{"content":"Thera is taking a moment. Try again in a few seconds."}}]}\n\ndata: [DONE]\n\n` so the client closes cleanly.
- No design-system tokens are touched; new inputs reuse existing shadcn `Input`, `Switch`, chip patterns.