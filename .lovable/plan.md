
## Therapist Signup: Full 5-Step Guided Flow

### What the user wants
When someone selects "I'm a therapist" in the questionnaire, they should go through a **complete guided journey** in this exact order:

1. **Create Account** — email/password signup (inline, no redirect to the generic Auth page)
2. **Safety** — acknowledge platform limitations and clinical responsibility
3. **About You** — professional details (existing TherapistApplicationForm fields)
4. **Agreement** — therapist-specific terms (platform rules, ethical practice, rate transparency)
5. **Submit** — final review and submit for approval

### Current flow (the problem)
- Questionnaire → `/become-therapist` → landing page with a button → `TherapistApplicationForm`
- The user must already be logged in; there's no account creation step built into the therapist path
- No safety or agreement steps exist

### New flow

```
/questionnaire → selects therapist intent
      ↓
/become-therapist  (landing page, unchanged — overview, benefits, how it works)
      ↓  "Start Your Application" button
/therapist-signup  (NEW page — 5-step wizard)
  Step 1: Create Account  (email + password fields, calls supabase signUp)
  Step 2: Safety          (5 checkboxes, therapist-specific)
  Step 3: About You       (existing TherapistApplicationForm fields, steps 1–5)
  Step 4: Agreement       (therapist platform terms, 4 checkboxes)
  Step 5: Submit          (summary + submit button → inserts therapist_applications row)
```

If the user is **already logged in** when they hit `/become-therapist`, Step 1 (Create Account) is skipped automatically and they start at Step 2.

### Files to create / change

| File | Change |
|---|---|
| `src/pages/TherapistSignup.tsx` | **New page** — the 5-step wizard |
| `src/components/therapist/TherapistApplicationForm.tsx` | Extract form fields into a reusable `TherapistAboutYouFields` component so they can be embedded in Step 3 |
| `src/pages/BecomeTherapist.tsx` | Update "Start Your Application" button to navigate to `/therapist-signup` |
| `src/App.tsx` | Add `/therapist-signup` route |

### Step details

**Step 1 — Create Account**
- Email + password + confirm password fields
- "Already have an account? Sign in" link
- Calls `supabase.auth.signUp()` on Next; stores session
- If user already authenticated → skip to Step 2 automatically

**Step 2 — Safety**
Checkbox list (all required to proceed):
- I understand Theralink is a support tool, not a crisis service
- I accept clinical responsibility for clients I work with on this platform
- I will not use the platform with high-risk clients without additional in-person support
- I agree to maintain client confidentiality in line with my professional obligations
- I acknowledge that Theralink may audit platform activity for safety compliance

**Step 3 — About You**
Reuse the 5 existing form steps from `TherapistApplicationForm` (Personal Info, License, Education, Profile, Documents) — rendered inline inside the wizard.

**Step 4 — Agreement**
Checkbox list (all required to proceed):
- I confirm all credentials and information provided are accurate and can be verified
- I agree to the Theralink Therapist Terms of Service
- I understand my profile will only be visible to clients after approval
- I agree to respond to client messages within 48 hours

**Step 5 — Submit**
- Summary card: name, license, email
- "Submit Application" button → inserts row in `therapist_applications`
- On success: shows confirmation card (same as existing pending state on `/become-therapist`)
- Also invokes a therapist-specific welcome email (reuse `send-welcome-email` with a `role: 'therapist'` flag)

### Account creation + application linking
After `signUp()` succeeds in Step 1, the `userId` is held in state for the rest of the wizard. The `therapist_applications.user_id` is set from this value at submit time — same as the existing form.

### No database changes needed
The existing `therapist_applications` table already has all required columns. The new flow just collects the data across more structured steps and adds the safety/agreement checkboxes (stored as boolean flags in state only — no new columns required unless tracking consent is needed).
