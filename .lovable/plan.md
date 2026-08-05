# Fix quick notes, workspace actions, recommendations, journal prompts, and time-aware Today's Focus

## 1. "Failed to save note" (therapist Home quick note)

Confirmed cause: the Home view writes to a `therapist_quick_notes` table that does not exist in the database (an information_schema lookup returns no columns for it).

Fix: create the table properly — therapist_id, client_id, note_type, session_date, note_content, timestamps — with grants, RLS so a therapist can only read/write their own notes for their own clients, and an updated_at trigger. Then surface the real error text in the toast instead of a bare "Failed to save note", so future failures are diagnosable.

## 2. Workspace: add chat, video call and messaging (second image)

The Workspace sub-nav currently has only Session Notes, Treatment Goals and Video Sessions, and the row scrolls off-screen on mobile.

- Add a **Messages** tab that opens the existing therapist–client chat inline for the selected client (reuses the current chat drawer component in an embedded mode).
- Add quick actions in the Workspace header for the selected client: Message, Start video call now, Schedule session, Session prep — the actions that were removed from the client cards earlier.
- Make the tab strip fit small screens: horizontally scrollable with edge fade, icon + short label, no clipped text like "Video Sessio".

## 3. "Recommended for you right now" leads to the wrong place

Today every recommendation is mapped through a small keyword table that mostly returns `/tracks`, `/check-in`, `/journal` or `/therapeutic-tools`, so distinct cards (e.g. "A big decision you can't un-make") all land somewhere generic. Match percentages like "5% match" also get shown.

- Build one shared route resolver that maps a recommendation to the concrete in-app destination it names: specific therapeutic tool routes (from the existing tool route helper), specific moments (`/moments/*`), specific companions/tracks by id, journal, check-in, evening ritual, Thera AI, Journey.
- When no in-app destination genuinely fits, the card becomes an **off-app action card**: a short, concrete, clinically sensible instruction the user can do in the real world (e.g. "Step outside for five minutes without your phone"), with a Done control that logs it — no dead link to a generic list.
- Hide the "% match" number and show only the human reason line.

## 4. "Thera suggests" missing in Journal on mobile

The prompt chips only render when the user already has stored memory facts with importance ≥ 5; with no facts the whole block returns null, and they also only render while the body is empty. Add a fallback set of prompts derived from the user's current focus areas and time of day so the block always appears, and keep it reachable after typing starts (collapsed strip above the keyboard rather than disappearing).

## 5. Today's Focus: actions must match the time of day and the focus area

Confirmed causes:
- The plan generator computes the hour with `new Date().getUTCHours()` — the server's UTC hour, not the user's local time.
- Slot/time-band matching is only a soft ±2 score nudge, so an afternoon-only action can win the "Tonight" slot (the "lunch away from your desk" case).

Changes:
- Send the client's local hour and timezone offset with the plan request and use that everywhere instead of UTC.
- Make time band a **hard filter**: an action may only fill a slot whose band it declares (or `any`). Slots that have no qualifying action fall back to a curated per-band, per-focus-area default rather than borrowing a mismatched one.
- Expand the action library so each focus area (work burnout, anxiety, stress, low mood, relationships, confidence, sleep, grief, loneliness) has distinct Morning / Afternoon / Evening / Night actions, written in the existing plain, clinical, non-cheerleading voice. Use the examples in the request as the reference for tone and specificity.
- Guarantee four unique actions per day — no relabelling the same action across slots.
- Route into Theralink whenever the activity can happen in-app, phrased as a CTA with an arrow: journal → Journal, reflect → today's Reflection, feelings → Mood Check-in, talk it through → Thera AI, gratitude → Journal gratitude entry, review progress → Journey. Off-app actions stay off-app but keep a Done control.
- Update the AI prompt used for generated (non-library) steps so it is given the local time band and focus areas and is told the action must be possible at that time of day.

## Technical notes

- New migration: `public.therapist_quick_notes` with grants, RLS, updated_at trigger.
- Edge function `generate-focus-plan`: accept `local_hour` / `tz_offset`, replace `localHour()`, harden `pickSlotBands` into a filter, extend seeding of `focus_action_library` with band-specific rows per category, and add in-app CTA routes on those rows.
- Edge function `generate-todays-focus`: pass the local band into the model prompt and validate returned steps against the band.
- Frontend: `useAdaptiveRecommendations` route resolver + off-app action variant; `AdaptiveRecommendationsCard` drops the score line; `MemoryJournalPrompts` gains focus-area/time fallbacks; `TherapistWorkspace` gains Messages tab, header quick actions, scrollable tab strip; `HomeView` quick note shows the real error.
