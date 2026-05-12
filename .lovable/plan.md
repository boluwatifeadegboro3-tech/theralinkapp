## 1. Find a Therapist — show all verified therapists

**Problem:** `therapist_profiles_public` view filters `WHERE therapist_available = true`, hiding verified therapists who have toggled themselves off.

**DB migration** — recreate the view to include any verified therapist (with a bio) regardless of availability:

```sql
DROP VIEW IF EXISTS public.therapist_profiles_public;

CREATE VIEW public.therapist_profiles_public
WITH (security_barrier = true, security_invoker = on) AS
SELECT
  p.id, p.nickname, p.therapist_bio, p.therapist_specialties,
  p.therapist_available, p.therapist_verified,
  p.therapist_hourly_rate, p.therapist_avatar_url, p.therapist_currency
FROM public.profiles p
WHERE p.therapist_verified = true
  AND p.therapist_bio IS NOT NULL
  AND length(trim(p.therapist_bio)) > 0;

REVOKE ALL ON public.therapist_profiles_public FROM PUBLIC, anon;
GRANT SELECT ON public.therapist_profiles_public TO authenticated;
```

**Frontend:**
- `useTherapistMarketplace.ts`: stop sorting only by `therapist_verified` (everyone is now verified); sort by `therapist_available DESC`, then average rating, then rate. Keep the existing batched reviews query.
- `TherapistCard.tsx`: when `therapist_verified` is true, drop the "(Pending)" fallback. Replace the availability `Badge` with two states: green "Available" / muted "Not taking new clients". Disable the "Book session" CTA on the detail page when unavailable but keep "View profile" / "Message" usable.
- `TherapistMarketplace.tsx`: add a single "Available now" filter chip (default off) so users can narrow if they want.

## 2. "What you're carrying" — comprehensive expansion

Edit `src/lib/lifeExperiences.ts` only. Keep the 8 existing groups + add 2 new ones, expanding to ~70 items total. New items are plain English, not clinical.

Additions per existing group (representative — final list in code):
- daily_life_and_self: + "Constant low-level anxiety", "Perfectionism that exhausts me", "Overthinking everything", "Low motivation"
- relationships: + "Loneliness even around people", "Trust issues", "A relationship I can't leave", "Friendship I'm scared to lose"
- loss_and_change: + "An estrangement I haven't grieved", "A pet I lost", "A version of life I didn't get"
- identity_and_meaning: + "Cultural or racial identity", "Returning to (or leaving) faith", "Feeling I don't belong anywhere"
- work_and_money: + "Studying and the pressure of it", "Debt I can't see past", "Starting over later than I planned"
- trauma_and_past: + "Sexual trauma", "Domestic abuse — past or present", "Bullying that still echoes", "Medical trauma"
- parenthood: + "Trying to conceive", "Co-parenting after separation", "Estranged from a child"
- big_life_moments: + "Getting married", "Becoming a carer", "Retirement"

New groups:
- **health_and_body** — "A long-term health condition", "Chronic pain or fatigue", "Disordered eating", "Hormonal shifts (peri/menopause, PMDD)", "Recovery after surgery or illness"
- **mind_and_focus** — "Suspecting I'm neurodivergent (ADHD/autism)", "Recently diagnosed neurodivergent", "Intrusive thoughts", "Panic attacks", "OCD-like loops", "Substance use I'm worried about", "Gambling or compulsive behaviour"

`ITEM_TO_GROUP` rebuilds automatically (it's derived). Onboarding `LifeExperienceStep` and `LifeExperiencesSheet` read from this list — both will pick up new items with no further changes. No DB migration (column is `jsonb`).

## 3. Settings → Security — surface account issues with one-click fixes

Replace the static "Password" row in `SecuritySettings.tsx` with a small **Security health** checklist that runs locally on mount and renders one row per check, each with a "Fix" button that opens the relevant flow inline.

**Checks (client-side, no new tables):**
| Check | Signal | Severity | Fix action |
|---|---|---|---|
| Two-step verification off | `supabase.auth.mfa.listFactors()` → no verified TOTP | warn | "Turn on 2FA" → opens existing `TwoStepVerificationCard` enroll dialog |
| Weak password | Open new password dialog: zxcvbn-lite scoring (length ≥12, mixed case, number, symbol) on change | info | "Change password" → opens existing change-password dialog |
| Email unverified | `user.email_confirmed_at == null` | warn | "Resend verification" → `supabase.auth.resend({ type: 'signup', email })` |
| Stale session / old sign-in | `last_sign_in_at` > 30 days | info | "Re-authenticate" → sign out, redirect to `/auth?redirect=/settings` |
| Recovery email missing (placeholder for future) | hidden if not set up | — | — |

**UI:**
- New `SecurityHealthCard` component above the existing password row.
- Each row: icon (green check / amber warn), title, one-line explanation, "Fix" button on the right.
- "All clear" empty state when nothing fails.
- Reuses existing `TwoStepVerificationCard` and password dialog (lifted into the parent so the "Fix" button can open them).

**Refactor:**
- Move the password change `Dialog` and the 2FA enroll dialog state into `SecuritySettings` (or extract a tiny `useSecurityChecks` hook) so the health card can trigger them via callbacks.
- No DB changes, no edge functions, no new dependencies.

## Out of scope
- No changes to onboarding flow (only the data list grows).
- No new admin/Trust-page security UI.
- No password-strength meter inside the public Auth page (only Settings).
- No translation keys added for the new experiences in this pass — English copy only; i18n parity test will need follow-up.

## Acceptance
1. Marketplace shows every verified therapist with a bio. Unavailable ones display a "Not taking new clients" badge and their booking CTA is disabled.
2. Onboarding and the "What you're carrying" sheet show the expanded list, grouped under 10 categories. Existing saved selections still load.
3. Settings → Security shows a health checklist; each warning has a working "Fix" button that opens the right inline flow. When everything passes, an "All clear" state is shown.
