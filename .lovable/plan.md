
## 1. How TheraLink protects client & therapist security and confidentiality

This is a chat answer, not a code change. The full, public-facing version of this is already on `/trust`. The short version I'll give in the reply:

- **Encryption** — TLS 1.3 in transit (HSTS preloaded), AES-256 at rest, encrypted backups.
- **Row-Level Security on every user table** — therapists physically cannot query another therapist's clients, even if app code had a bug. Roles live in a separate table to block privilege-escalation patterns.
- **Per-entry sharing** — reflections, journals and check-ins are private by default. Clients opt in per entry; there is no all-or-nothing toggle.
- **Account security** — no anonymous signups, leaked-password check (HIBP), optional TOTP two-step verification, new-device sign-in email alerts, sign-out-of-all-devices control.
- **Edge functions** — explicit JWT validation, CORS lockdown, rate limiting on sensitive endpoints (account deletion, unsubscribe, referrals, test reminders).
- **AI** — Lovable AI Gateway (Gemini). Mental-health content is **never** used to train models.
- **Audit logging** — sensitive therapist actions (viewing a client's check-ins, opening a pre-session digest) are logged.
- **Data residency** — UK/EU primary; SCCs for any sub-processor outside the UK.
- **Retention** — accounts inactive 24 months are soft-deleted; 30-day grace then hard-delete. Cascading deletion across 27+ tables on user request.
- **Storage** — therapist credentials in private buckets with verification-chain RLS.
- **Incident response** — documented policy at `/security/incident-response`; ICO notified within 72h where required.
- **What we never do** — sell data, train AI on user content, share with ad/analytics profilers.

I'll link `/trust`, `/privacy-policy`, `/dpa`, `/dpia`, `/security/incident-response` in the reply.

## 2. Weekly reflection — never show again

File: `src/components/tracks/WeeklyIntegrationPrompt.tsx` and `src/pages/Tracks.tsx`.

Currently the prompt re-appears each week unless the user fills it in. We'll add a permanent dismissal:

- In `WeeklyIntegrationPrompt`, change the `X` close button to write `localStorage.setItem('weekly_reflection_dismissed', '1')` before calling `onDismiss`.
- In `Tracks.tsx` `checkWeeklyIntegration()`, short-circuit early if that key is set, so `setShowWeeklyPrompt(true)` never fires again.

Pure frontend, no migration. (We can later expose a "Reset" toggle in Settings if needed — out of scope for now.)

## 3. Customisable feelings on the check-in tags step

File: `src/pages/CheckIn.tsx` — `TagsStep` component (lines 760-805) and `FEELING_OPTIONS` (line 65).

Add an inline "+ Add your own" affordance under the chip grid:

- A small ghost button labeled `+ Add your own` that reveals an `<Input>` + `Add` button.
- On submit: trim, lowercase-id, cap length at 24 chars, cap total custom tags at 5, dedupe against built-in IDs and existing customs.
- Custom tag is appended to the `selected` array (which is already a `string[]` and saved to `check_ins.feeling_tags` — no schema change needed).
- Render custom tags as additional chips alongside the built-ins, using a generic `Sparkles` icon (or no icon) to distinguish them. Tapping toggles them off; long-press / small × on the chip removes it from the local custom list.
- Persist the user's custom tag library in `localStorage` (`checkin_custom_feeling_tags`) so it pre-populates next time. (No DB change; we can migrate to a `profiles.custom_feeling_tags` column later if the user wants it cross-device.)

### Technical notes
- Input sanitization rule already in project memory (reflection ≤200, nickname ≤50) — custom tag will follow same pattern: trim, strip non-printable, cap at 24 chars.
- No backend/RLS changes. No new edge functions. No new migrations.

## Files touched
- `src/components/tracks/WeeklyIntegrationPrompt.tsx` — persist dismissal
- `src/pages/Tracks.tsx` — respect dismissal flag in `checkWeeklyIntegration`
- `src/pages/CheckIn.tsx` — extend `TagsStep` with custom-tag input + localStorage persistence
