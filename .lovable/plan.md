

## Goal
Three small dashboard polish fixes + a new branching role-picker onboarding entry.

## 1. Recent check-ins polish — `RecentCheckinsCard.tsx`
- Remove the `{c.mood_int}/10` chip on the right of each row. Show emoji circle + tags only.
- Change the date row layout from `justify-between` to a simple line (date · time, left-aligned).
- Only render reflection text if `reflection_text.trim().length > 10` (drops noisy short answers like "no", "ok", "yes").

## 2. Check-in CTA copy — `CheckInPromptCard.tsx`
- Headline when **not** checked in today: **"How are you feeling *right now?*"** (already correct — verify).
- Headline when checked in today: **"Add another *reflection?*"** (already correct).
- The user's note flags they're seeing the wrong headline state — likely `todayCheckedIn` is computing true incorrectly OR the labels were swapped. Plan: re-verify the prop wiring in `Dashboard.tsx` (`calculateTodayCheckedIn`) and ensure the **default / not-checked-in** state shows "How are you feeling right now?" — keep current copy mapping; no swap needed, just confirm during implementation that the live preview matches.

## 3. Colour tweaks
- `CheckInPromptCard.tsx`: change card background from `#1a1714` → **`#1e3a2f`** (deep warm forest green). Keep gold italic accent + sage primary CTA.
- `Dashboard.tsx` daily-quote band: change the `Daily reflection` eyebrow colour from gold → **`#4a7c6a`** (sage) so it matches the other section eyebrows. The italic quote body stays gold.

## 4. Branching onboarding flow — new entry screen + therapist intake

### New entry: "I am joining as…"
Add a new first step before any onboarding content. Implementation: a small new page `src/pages/RoleSelect.tsx` shown right after signup (and reachable at `/role-select`).
- Two large cards: **Therapist** (stethoscope icon, sage) and **Client** (heart icon, warm cream).
- Selecting **Therapist** → navigates to `/therapist-intake` (new lightweight 5-question wizard, see below).
- Selecting **Client** → navigates to `/onboarding` (existing client flow, restructured to match the 5 questions specified).
- Selection is persisted to `profiles.intent_role` (existing column already used) and to localStorage (`theralink_role_intent`) so refresh / back-button never crosses streams.

### Therapist intake — new `src/pages/TherapistIntake.tsx`
Lightweight 5-question wizard (separate from the rigorous `/therapist-signup` credentialing flow, which still runs after intake to gate marketplace visibility). Questions:
1. Name + professional title (`Dr / Mr / Ms / Mx / Other` select + name input).
2. Type of therapy practiced (CBT, Psychotherapy, Counselling, Coaching, Other — single-select, "Other" reveals input).
3. How many clients currently seeing? (numeric input, `0-200`).
4. Biggest challenge between sessions (multi-select chips: Admin & notes, Tracking client progress, Client engagement, Session prep).
5. How did you hear about Theralink? (single-select: Search, Social, Colleague, Conference, Other).

On submit, persist to `profiles` (nickname = first name, `professional_title`, `practice_modality`, `current_client_count`, `between_session_challenges` jsonb, `referral_source`) and mark `onboarding_completed = true`. Show the warm welcome screen → route to `/therapist`.

### Client intake — restructure existing `src/pages/Onboarding.tsx`
Replace the current 6-step flow with the requested 5 questions, in this order:
1. First name (text input, saved to `profile.nickname`).
2. Currently working with a therapist? (Yes / Not yet — radio cards).
3. If "Yes" → optional therapist invite code field (skippable). Uses existing invite-code lookup.
4. What brings you to Theralink? (multi-select: Support between sessions, Track how I'm feeling, Feel less alone, Prepare for sessions — saved to `onboarding_goals`).
5. Privacy reassurance screen — "Your space is private. Only you and your therapist can see your check-ins." with a Lock icon, sage-cream gradient, single "Enter Theralink" CTA.

Existing safety/eligibility consent is preserved as a small required checkbox on screen 5 (legal requirement remembered from `mem://safety/onboarding-eligibility-consent`) so we don't drop the BACP/GDPR-aligned consent gate. All other current onboarding steps (country, baseline assessment) move to a *post-onboarding* optional setup card on the dashboard rather than blocking entry.

On submit → existing `/dashboard`.

### Routing & strict separation
- `Auth.tsx` post-signup branch: when `profile.onboarding_completed === false` AND no `intent_role` set → redirect to `/role-select` instead of `/onboarding`.
- `Dashboard.tsx` and `Therapist.tsx` redirect logic stay unchanged — they already gate on `onboarding_completed`.
- Therapist users can never see the client onboarding (gated by `intent_role === 'therapist'` check at the top of `Onboarding.tsx`, which redirects to `/therapist-intake`). Same protection in reverse on `TherapistIntake.tsx`.

### Note on the existing `/therapist-signup` credentialing wizard
The rigorous 5-step credential application (`TherapistSignup.tsx`) is **kept intact** and still required for marketplace visibility & verified badge. The new `/therapist-intake` is the *first-touch* welcome wizard that gets a therapist into their console quickly; the credentialing wizard is surfaced inside the therapist console as a "Complete your professional profile" call-to-action, and is what unlocks the public marketplace listing. (If you'd rather *replace* the credentialing wizard entirely with this 5-question intake, say the word and I'll fold them together — but you'd lose license verification.)

## Files

**Edited**
- `src/components/dashboard/RecentCheckinsCard.tsx` — drop `/10` chip, simplify date row, gate reflection on >10 chars.
- `src/components/dashboard/CheckInPromptCard.tsx` — bg → `#1e3a2f`; verify headline copy.
- `src/pages/Dashboard.tsx` — daily-reflection eyebrow colour → `#4a7c6a`.
- `src/pages/Onboarding.tsx` — restructure to client-only 5-step flow + intent gate.
- `src/pages/Auth.tsx` — post-auth branching to `/role-select` when intent unset.

**New**
- `src/pages/RoleSelect.tsx` — two-card "I am joining as…" picker.
- `src/pages/TherapistIntake.tsx` — 5-question therapist quickstart wizard + warm welcome.
- Routes added in `src/App.tsx`: `/role-select`, `/therapist-intake`.

**Migration**
- Add nullable columns to `profiles`: `intent_role` (text), `professional_title` (text), `practice_modality` (text), `current_client_count` (int), `between_session_challenges` (text[]), `referral_source` (text). All optional; RLS is already per-user on profiles.

**Not touched**
- I'm Spiraling button + modal · Admin pill · Console pill · existing therapist credentialing wizard · client dashboard layout (besides the two visual fixes above) · therapist dashboard.

## Verification
- Recent check-ins: no `5/10` chip anywhere; emoji + tags + (only if >10 chars) italic reflection.
- Check-in card: deep forest-green `#1e3a2f` background, gold italic accent, sage CTA. Default headline reads "How are you feeling *right now?*" before any check-in today.
- Daily reflection eyebrow renders sage `#4a7c6a`, matching other eyebrows; italic quote stays gold.
- A brand-new signup lands on `/role-select`, picks Therapist → 5-question therapist intake → welcome → `/therapist`. Picks Client → 5-question client intake → welcome → `/dashboard`. Therapist can never reach client questions and vice versa, even via direct URL.
- Mobile (393×587): role picker, both intakes stack cleanly; no horizontal scroll.

