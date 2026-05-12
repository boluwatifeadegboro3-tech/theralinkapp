# Plan

## Part 1 — Plain-English answer about AI handling (for therapists)

I'll surface this as a short, copy-pasteable explanation. Based on what's actually wired up in the codebase today:

**What the AI does**
- **Pre-session digest (therapist-facing):** 22–26h before each scheduled session, an automated job (`generate-pre-session-digest`) sends the client's last 14 days of check-ins (mood, stress, sleep, energy, feeling tags, free-text reflections), recurring themes, life-experience tags, and any safeguarding flags to Gemini 2.5 Flash via the **Lovable AI Gateway**. It returns a 4–7 sentence narrative shown to the therapist.
- **Other AI touches:** post-check-in reflections, regulation recommendations, focus insights, a draft session-note helper, and the in-app "Thera" companion all go through the same gateway when triggered.
- **Risk screening is NOT done by the AI.** Crisis language detection is a deterministic local keyword scan (`src/lib/riskDetection.ts`) — runs in the browser, never leaves the device. It flags phrases like "want to die", "kill myself", etc. and creates a safeguarding alert for the therapist. The model is not used to judge risk.

**Where data goes**
- Client text is sent to Google's Gemini models **through the Lovable AI Gateway** (a server-side proxy). It does not go to OpenAI or any other provider unless explicitly chosen.
- Per Lovable AI Gateway + Google's Vertex/Gemini API terms: prompts and responses are **not used to train models** and are not retained beyond what's needed to serve the request (Google's standard enterprise API stance — distinct from consumer Gemini).
- TheraLink itself stores the original check-in/reflection in our database (encrypted at rest, RLS-restricted) and stores the AI-generated digest in `pre_session_digests` for the therapist.
- **Direct messages** between client and therapist are *not* sent to the AI. They're stored, screened locally for crisis keywords, and shown to the therapist.
- **Journal entries / private reflections** are only sent to AI when the user triggers an AI feature on them (e.g. asks Thera, requests a reflection). Otherwise they sit in the database, visible only to the user (and therapist if explicitly shared).

I'll add this as a `/ai-transparency` page (or a section on `/trust`) so you can link therapists to it.

## Part 2 — Companions become read-only guided tracks

- In `src/data/companions.ts`: convert every entry to `kind: 'read'` with proper `body` content (longer-form, multi-section "lesson" style — ~5–8 short sections per companion, similar in shape to a guided track lesson).
- In `src/pages/Companions.tsx`:
  - Remove the kind filter pills (audio/video/read) — everything is read now.
  - Remove the audio/video icons; use a single book/lesson icon.
  - Replace the modal with a full-screen reader route `/companions/:id` styled like a guided-track lesson: progress through sections with "Next" buttons, a small progress bar, and a "Mark as complete" action at the end.
  - Persist completions to a lightweight table (reuse `user_tool_entries` with a `companion_id` tag, or add a tiny `companion_completions` table — I'll use `user_tool_entries` to avoid a migration).
- Tag-based "For you" filtering by life experiences stays.

## Part 3 — Remove the floating "I'm Spiraling" button

- In `src/components/AppShellAdornments.tsx`: remove the `EmergencyRegulationButton variant="floating"` render (and its lazy import / suppressed-routes list).
- Keep the **inline** "I'm Spiraling" entry on the Dashboard (`Dashboard.tsx` line 159) and the Get Help / Emergency routes — users still have a clear path, just no persistent floating button.
- Remove the related memory entry `mem://ui/floating-emergency-button-behavior`.

## Files touched
- New: `src/pages/AITransparency.tsx`, `src/pages/CompanionLesson.tsx`
- Edited: `src/data/companions.ts` (rewrite content as long-form reads), `src/pages/Companions.tsx`, `src/components/AppShellAdornments.tsx`, `src/App.tsx` (routes)
- Memory: update companion + remove floating-button memory

## Out of scope
- No changes to risk detection, messaging, digest generation, or RLS.
- No changes to therapist-side UI in this pass.
