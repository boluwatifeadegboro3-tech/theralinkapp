# Roadmap status

- ✅ Phase 1 — Check-in rebuild (open-ended, dump mode, mood gradient, risk detection, quiet streaks)
- ✅ Phase 3 — Life-experience taxonomy (8 groups, ~40 experiences) wired through onboarding, check-in prompts, and the retrofit nudge
- ✅ Phase 2 — Between-sessions intelligence
  - Adaptive HeroGreeting subline based on latest mood / staleness
  - `/companions` library (audio/video/read), filtered by user's life experiences
  - `/memory` page (narrative, recurring themes, things you've written, life experiences)
  - `/ritual/evening` 2-minute close-the-day ritual that writes a `guided`-mode check-in
  - New tiles in BetweenSessionGrid: Companions, Memory, Close the day
- ✅ Phase 4 — Therapist intelligence layer
  - `generate-pre-session-digest` edge function (Lovable AI Gemini 2.5 Flash) writes to `pre_session_digests`
  - Hourly cron looks for sessions ~24h out and generates the missing digest
  - `send-therapist-weekly-review` edge function (Resend) — Sunday 8am UTC summary email (sessions on the calendar + clients having a heavier-than-usual week)
  - Existing `draft-session-note` covers the post-session SOAP draft path

## Notes

- Companion audio/video are still UI stubs — copy is in place, files can drop in later.
- Cron jobs scheduled with `pg_cron` + `pg_net`; managed via `cron.job` (`generate-pre-session-digest-hourly`, `therapist-weekly-review-sunday`).
- Heavier-than-usual = 7-day avg mood ≤ 4 OR any safeguarding alert in window.
- No billing, RLS posture, Quiet Mode, or messaging-boundary logic was touched.
