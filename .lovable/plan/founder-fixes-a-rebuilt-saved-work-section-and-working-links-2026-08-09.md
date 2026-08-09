# Founder fixes, a rebuilt Saved Work section, and working links everywhere

A large batch, grouped so each part is independently verifiable.

## 1. Founder view errors

Confirmed cause: three founder database functions read `p.full_name` and `p.is_therapist` on the profiles table. Neither column exists — the profile table uses `nickname` / `public_display_name` for names, and therapist status lives in the roles table. That is why "column p.full_name does not exist" appears under the users table and live activity, and "column p.is_therapist does not exist" under Platform analytics.

Fix: rewrite `founder_live_users`, `founder_activity_feed`, `founder_dashboard_data` and `founder_platform_analytics` to use `coalesce(public_display_name, nickname, email)` for the display name and a join on the roles table for therapist counts. The AI briefing card fails for the same reason (it calls the snapshot function server-side), so it will start working once the snapshot query is fixed.

## 2. Progress / Journey — "Am I getting better?"

Rebuild the page around that single question:
- One headline answer at the top in plain English: better, about the same, or harder lately — with the period it covers.
- One direction line showing how you have moved over time, no jargon and no wheel of scores as the lead.
- A short "what's behind this" list: the two or three things that moved most (sleep, overthinking, mood), each in a sentence.
- Everything else (streaks, totals, tool counts) demoted below the fold as supporting detail.


## 3. Cards that keep coming back

- "We noticed" and "Suggestion": dismissing now hides them for 24 hours. Change to: dismissed permanently for that specific insight, and it can only reappear if the underlying pattern re-triggers after a fresh signal (new check-in data changes the pattern).
- "Thera wants to ask you something": mark the opener as consumed as soon as it is clicked, so it never shows again for that prompt.

## 4. Right now (dashboard moments)

Add more entry points: I'm feeling anxious, I'm overthinking, I can't sleep, I feel numb, I'm panicking, I feel guilty — each mapped to a real destination (existing moment flows or the matching therapeutic tool). No tile without a working screen.

## 5. Moment flows: keep going until "better"

- Breathing circle starts animating immediately on open (no delay, no pre-roll countdown).
- After each step's "how are you now?": choosing **same** or **worse** always offers a *new, different* next step — cycling through remaining in-app steps and, importantly, real-life actions relevant to the state (step outside, cold water, call one person, eat something, move for two minutes). The loop only ends when the person says **better** or exits.

## 6. Today's Focus feels laggy

Cache the focus plan so returning to the dashboard renders the last plan instantly from cache while any refresh happens quietly in the background. No blank/skeleton flash on return navigation.

## 7. Your Saved Work — its own section

New route `/saved` with its own page, linked from the dashboard (dashboard shows a compact preview only).

It will hold everything unfinished and worth returning to:
- Therapeutic tool entries (all categories, not just some)
- Habit tracker entries
- Started-but-unfinished tracks and modules
- Steps from Today's Focus that were not completed
- Journal drafts

Each item shows where it came from ("Therapeutic tools - Worry Tree", "Track - Anxiety, module 3") and clicking opens the exact tool/module in the state it was left, never the general tools hub.

## 8. Links must always land somewhere real

- Recommended tools open the exact tool, not the hub.
- Psychoeducation: "Try Thought Challenge" and "Try the TIPP skill for regulation" become working links.
- "Explore other tools for managing worries" links to the overthinking tool category.
- Anything phrased as reflecting/writing opens the journal composer.
- Thera recommendations: if the destination resolves, show a working link; if the action is off-app (a walk, a call), show no link at all. Every remaining link is validated against the route table before render.

## 9. Notifications

Clients connected to a therapist get a notification to complete Session Preparation, with a direct link to that tool.

## 10. Smaller items

- Recent check-ins: remove the "All" filter, leaving Journals and Check-ins.
- Landing page: add "Sign up" next to "Sign in".
- Client invite links: no 7-day expiry, no single-use lock. A therapist's link stays valid, and after a client redeems it a fresh code is generated automatically so the link is always live.

## 11. Connection integrity

- On disconnect: the client immediately loses access to that therapist's client view, and is removed from the therapist's client list (both directions, no stale rows).
- Confirmed gap: the marketplace query returns anyone with `discoverable = true` without checking the therapist role. It will additionally require an active therapist role, so demoting a therapist to a normal user removes them from Find a therapist straight away.

## Technical notes

- Migration: rewrite the four founder functions; add role check to `get_discoverable_therapists`; add columns for saved-work source references if needed.
- Frontend: new `src/pages/SavedWork.tsx` + expanded `useSavedWork`; `MomentsGrid` new tiles; moment step engine with an off-app action pool; focus plan cached via query client `initialData`/`placeholderData`; dismissal state changed from a 24h window to durable per-insight dismissal.
