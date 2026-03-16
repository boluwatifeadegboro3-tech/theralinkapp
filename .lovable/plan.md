
## Plan: 3 Improvements — Therapist Entry, Application Attachment & Journal Free-Write

---

### 1. Therapist "Apply to join" → Preview before application

**Current behaviour**: The small banner on slide 0 (`Are you a therapist? Apply to join the platform →`) links directly to `/become-therapist` which immediately shows the full benefits page.

**What the user wants**: When a therapist clicks that link from the landing page, they see the therapist value proposition ("For Therapists" content) **first**, then can click through to start the application.

**Solution**: The `/become-therapist` page already has all the content (benefits, steps, requirements, CTA). It IS the "preview before application". The problem is the user wants this content surfaced more prominently from the landing page — specifically inline, not a separate page hop.

**Change**: Convert the "Are you a therapist?" banner on slide 0 into a proper expandable card. When clicked, it **expands in-place** (animated) to show a mini version of the therapist pitch (the same 6 bullets from slide 7's "For Therapists" slide), with a "Start your application →" CTA that goes to `/become-therapist`. The slide 7 "For Therapists" stays as-is.

**File**: `src/pages/Landing.tsx` — expand the therapist banner section in `case 0` to be a toggleable panel.

---

### 2. Customizable attachment in the therapist application form

**Current state**: `TherapistApplicationForm.tsx` has 4 steps (Personal Info, License, Education, Profile) with no file upload. Document uploads exist only post-approval in `CredentialSubmissionForm`.

**What the user wants**: Add a file attachment step inside the application form so therapists can upload documents (CV, license certificate, etc.) during their initial application.

**Changes**:
- Add a Step 5 "Documents" to `TherapistApplicationForm.tsx` with:
  - File input accepting PDF, JPG, PNG up to 5MB
  - Label: "Supporting Documents (optional)" — CV, license certificate, certificates
  - A list of uploaded files with remove button
  - Files upload to Supabase Storage bucket `therapist-documents` and paths stored
  - The `STEPS` array updated to include `{ id: 5, title: 'Documents', icon: Paperclip }`
  - `totalSteps = 5`, navigation updated accordingly
- Store uploaded file paths in the `therapist_applications` table — need to check if `document_urls` column exists there or only in `therapist_credentials`

From the schema, `document_urls` exists on `therapist_credentials` NOT `therapist_applications`. So we'll add an `attachment_urls` column to `therapist_applications` via a migration, and store file paths there.

**Files changed**:
- `src/components/therapist/TherapistApplicationForm.tsx` — add step 5 with file upload UI
- Database migration — add `attachment_urls text[] default '{}'` to `therapist_applications`

---

### 3. Journal free-write after AI questions

**Current state**: `JournalNewEntry.tsx` has steps: `intro → prompt1 → prompt2 → prompt3 → done`. After 3 Thera questions there's no free space.

**What the user wants**: After the 3 guided questions, add a step where users can write freely whatever they want (not prompted by Thera).

**Change**: Add a `'freewrite'` step between `prompt3` and `done`:

```
Steps: intro → prompt1 → prompt2 → prompt3 → freewrite → done
```

The free-write step shows:
- A Thera bubble: "Is there anything else on your mind? This space is entirely yours."
- A large textarea with placeholder "Write freely — no prompts, no structure…"
- A "Skip" button and a "Save reflection" button
- The free-write content is appended to the saved entry with label "Your thoughts:"

**Files changed**:
- `src/pages/JournalNewEntry.tsx` — add `'freewrite'` to `STEPS`, add the step UI, include free-write content in the save logic

---

### Summary of files touched

| File | Change |
|---|---|
| `src/pages/Landing.tsx` | Expand therapist banner → toggleable mini-pitch panel on slide 0 |
| `src/components/therapist/TherapistApplicationForm.tsx` | Add step 5 with optional file attachment upload |
| `src/pages/JournalNewEntry.tsx` | Add `freewrite` step after prompt3 |
| DB migration | Add `attachment_urls text[]` to `therapist_applications` |
