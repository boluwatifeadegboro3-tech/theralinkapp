# Dashboard fixes, simpler Progress, and a rebuilt Founder view

## 1. Dashboard and suggestion fixes

**"Recommended for you right now"**
Every card must resolve to a destination that (a) exists in the app's route table and (b) matches what the person is actually going through right now (latest check-in, current concerns, time of day). Cards that can't clear both tests are dropped rather than shown. If nothing clears the test, the whole section is hidden — no generic "guided track / check-in" filler. Each card states in one line why it is being suggested.

**404 on the suggestion card (second image)**
The "There's a strategy you haven't finished yet → View progress" card links to a path that doesn't resolve. Every suggestion/notice destination will be validated against the router, and the unfinished-strategy card will link to the actual saved item, not a list.

**"We noticed" and suggestions must stay away for 24 hours**
Dismissing or completing a notice currently hides it for 14 days for notices, and intelligence insights use a separate path. Both become a single rule: dismissed or completed → not shown again for 24 hours, then eligible again. Persisted per user so it survives reloads and devices.

**Weekday strip (fourth image)**
Two problems: the letter is printed twice (inside the tile and again underneath), and completed check-ins aren't marking the tiles. Fix to one letter per day, with the tile filled only when a check-in exists for that day in the user's local timezone.

**Today's Focus "write" actions**
Any action about writing/journalling opens the journal composer (with the prompt pre-filled), never check-in history.

**Rule applied everywhere:** a recommendation, suggestion or focus action always lands on the screen where the thing is done, in the state where it can be done.

## 2. Progress made simple

- Remove "since you joined" phrasing everywhere; use the measured period instead ("over your last 14 check-ins", "compared with your first week of check-ins").
- Everything on the page recomputes on every check-in — the page refetches when a check-in is saved, so the score, trends, wheel and comparisons never lag.
- Simplify the page: fewer sections, one plain sentence per block, no jargon, no duplicated numbers. Each block either shows a real value or says plainly that there isn't enough yet.

## 3. Founder view — full rebuild

Rebuilt around one question: what is happening across the platform right now. Section switcher, with the live overview and activity feed always at the top.

**Live platform overview:** total users, active today, currently online, new signups today/this week, DAU, WAU, MAU, DAU/MAU stickiness, total therapists, connected therapist–client pairs, communities created, AI conversations today.

**Live activity feed:** realtime stream — registrations, therapist joins, check-ins, journals, therapist connections, exercises completed, AI conversations started, moods logged — filterable by type.

**Accurate "Last active" / presence:** a lightweight heartbeat while the app is open plus a timestamp write on meaningful actions (open, navigate, message, check-in, AI use). Shows "Online" only while the heartbeat is fresh, then live relative time (Now, 5 seconds ago, 2m 13s, 2h 14m, Yesterday, 5 days ago) with the exact timestamp and timezone on hover. Ticks in real time in the founder table.

**Sections:** user detail page, session analytics, retention, wellbeing analytics, AI analytics, therapist analytics, community analytics, growth and acquisition, revenue, notifications, health monitoring, feature usage, user search, user table, and a nightly daily snapshot with ▲/▼ comparisons against the previous day.

**Honesty rule:** where a number has no source yet, the fix is to add the capture when it's cheap and safe (device, app version, country/timezone, traffic source, session start/stop, AI latency and tokens, push/email opens). Where capture isn't possible yet (crash rate, some payment events), the metric shows "not tracked yet" — never a fabricated value.

**Order of delivery:** presence/last-active + live overview + activity feed + user table/search first, then wellbeing/AI/therapist/community, then growth, revenue, notifications, health, and the nightly snapshot.

## Technical notes

- New `user_presence` table (user_id, last_active_at, last_seen_ip-free device/app/timezone fields) written by a `useHeartbeat` hook (30s while visible, on focus, on route change) and by key actions; founder reads it via a security-definer RPC. RLS: users write only their own row; founder-only read.
- Session tracking table for opens/session length; nightly `founder_daily_snapshot` table filled by a pg_cron edge function.
- `src/pages/Founder.tsx` split into `src/components/founder/*` section components; metrics served by focused RPCs rather than one giant payload.
- `useAdaptiveRecommendations.ts`: validate every resolved route against the router's path list, gate cards on current check-in context, return empty when nothing qualifies; `AdaptiveRecommendationsCard` renders nothing on empty.
- Notice cooldown unified to 24h in `useTheralinkNotices.ts` and the intelligence insight dismissal path.
- `HeroGreeting.tsx`: single day label, timezone-correct check-in matching.
- `useJourneyData.ts` / `Growth.tsx`: reword periods, invalidate on check-in insert, reduce to the simplified section set.
- `src/lib/checkin/nextSteps.ts`: writing actions route to the journal composer.
