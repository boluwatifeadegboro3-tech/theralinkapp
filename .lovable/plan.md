# Plan

Four independent workstreams. All preserve existing design language, tokens, and animations.

---

## 1. Therapist workspace layout cleanup

**Remove side menu (desktop sidebar)**
- `TherapistLayout.tsx`: drop `<TherapistSidebar />` and the desktop grid column that hosts it. Main pane becomes full-width on desktop; `TherapistBottomNav` stays as the sole nav on mobile, and we add a slim top nav (logo + view title + Profile) for desktop since the sidebar is gone.
- Keep `TherapistSidebar.tsx` file but stop importing it (safe to delete later).

**Remove Requests from the dashboard**
- `TherapistDashboardView` / `HomeView`: remove the `SessionRequestsCard` block. Requests already live in the footer tab.

**Add Workspace to navigation**
- Extend `TherapistView` union with `'workspace'`.
- Replace the removed Requests slot on the dashboard with a **Workspace** entry card (quick link into the workspace view — the same content that lived behind the sidebar "Workspace" item).
- Add a **Workspace** item to the footer as a 6th tab OR (preferred, keeps 5-tab rhythm) swap the current dashboard tile: dashboard keeps Home/Clients/Tasks/Requests/Profile in footer, and Workspace is reached via the dashboard card. Confirm preference in build; default = dashboard card.

---

## 2. Email rebrand: "theralinkapp" → "Theralink"

**Sender identity**
- `send-transactional-email/index.ts` and `auth-email-hook/index.ts`: set `FROM_NAME = "Theralink"` and `FROM_EMAIL = "Info@theralinkapp.me"`. Header becomes `Theralink <Info@theralinkapp.me>`.
- Sweep every edge function under `supabase/functions/**` for hardcoded `theralinkapp` / `TheraLink App` / `noreply@` senders and replace.

**Template copy sweep**
Every file in `supabase/functions/_shared/email-templates/` and `supabase/functions/_shared/transactional-email-templates/`:
- Replace brand string `theralinkapp` → `Theralink` in visible copy (URLs untouched).
- Rewrite subject + body of `therapist-client-invite.tsx` per user's example:
  - Subject: `You're invited to connect on Theralink`
  - Body opener: `{therapistName} has invited you to join Theralink. Connect securely, access your mental health tools, and begin using Theralink with your therapist.`
- Apply the same tone pass to sibling invite/notification templates (client-invite, welcome, therapist-welcome, session reminders, etc.) so branding reads "Theralink" consistently — no "theralinkapp" surface anywhere.

Redeploy `send-transactional-email` and `auth-email-hook` after edits.

---

## 3. Therapist onboarding: expanded milestones

Keep the existing wizard shell (progress indicator, motion, card styling, Skip/Next controls). Split the current flow into **4 required milestones + 5 optional milestones**, one topic per screen so nothing feels crowded.

**Required (blocks "Submit for approval")**
1. **Personal Information** — full name, professional title, headshot upload, email
2. **Credential Verification** — registration/licence number, licensing body, government ID upload, years licensed
3. **Professional Profile** — years of experience, modalities, specialties, bio (≥150 chars, live counter), who you work best with, min/max client age, therapy types (Individual/Couples/Family/Group)
4. **Practice Information** — session formats (Video/Audio/In-person), country, timezone, availability summary, session fee

**Optional (each screen has visible "Optional" chip + Skip button)**
5. **Languages & Education** — languages spoken, education, additional certifications, professional memberships
6. **Media & Web** — intro video, practice website, profile banner, social links
7. **Practice Details** — office address, insurance accepted, sliding scale, session length, cancellation policy, evening/weekend availability, accessibility info
8. **Client Experience** — welcome message, what to expect in first session, treatment philosophy, average response time, free consultation
9. **Inclusivity & Specialisation** — LGBTQ+ affirming, faith-based therapy, cultural/multilingual expertise

**Submit gate**
- "Submit for approval" button disabled until all required fields on milestones 1–4 pass validation. Inline summary lists any missing required fields.

**Post-onboarding edit**
- Profile → Edit Profile exposes every field (required + optional) grouped by the same milestone headings.
- If any *verified* field (licence number, licensing body, government ID, years licensed) changes after approval:
  - Set `therapist_credentials.status = 'pending'` (re-verification).
  - Profile stays live (`is_published` / marketplace visibility unchanged) while re-review happens.
  - Show a banner: "Your updated credentials are under review."

**Schema**
- Reuse existing `therapist_applications` / `profiles` / `therapist_credentials` columns where present. Add columns only for genuinely new optional fields (e.g. `intro_video_url`, `profile_banner_url`, `office_address`, `insurance_accepted`, `sliding_scale`, `session_length_minutes`, `cancellation_policy`, `evening_weekend_availability`, `accessibility_info`, `welcome_message`, `first_session_expectations`, `treatment_philosophy`, `avg_response_time`, `free_consultation`, `lgbtq_affirming`, `faith_based`, `cultural_expertise`, `social_links jsonb`). One migration, with GRANTs and RLS unchanged (owner-only writes).

---

## 4. Remove "Profile Completeness"

- Delete the Profile Completeness card from the therapist console (dashboard/home view) and from Settings.
- Remove the related hook usage and any nav badges tied to it. Onboarding progress is now the single source of truth for completeness.

---

## Out of scope

- Redesigning the workspace inner content, dashboard cards, or footer icon set beyond the specific removals/additions above.
- Client-side navigation and client email templates (only the sender identity + brand word changes apply to them).
- Migrating existing therapist rows — new optional columns default null; existing therapists see empty optional fields they can fill from Edit Profile.
