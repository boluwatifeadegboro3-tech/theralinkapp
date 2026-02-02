
# Plan: Comprehensive Therapist Application Form & Fix Header Spacing

## Overview

Two issues to address:
1. **Therapist Application**: Currently only collects `user_id` - need a full form to collect all credentials/details upfront
2. **Header Spacing**: Menu items are cramped on mobile - need better responsive layout

---

## 1. Enhanced Therapist Application Form

### Current Flow (Problem)
```
Apply Page → Submit (user_id only) → Admin Approval → Fill Credentials in Portal
```

### New Flow (Solution)
```
Apply Page → Fill Complete Form → Submit → Admin Reviews Full Application
```

### Database Changes

**Extend `therapist_applications` table** to store application details:

```sql
ALTER TABLE public.therapist_applications 
ADD COLUMN IF NOT EXISTS full_name TEXT,
ADD COLUMN IF NOT EXISTS professional_title TEXT,
ADD COLUMN IF NOT EXISTS license_type TEXT,
ADD COLUMN IF NOT EXISTS license_number TEXT,
ADD COLUMN IF NOT EXISTS license_state TEXT,
ADD COLUMN IF NOT EXISTS license_expiry DATE,
ADD COLUMN IF NOT EXISTS years_experience INTEGER,
ADD COLUMN IF NOT EXISTS specialties TEXT[],
ADD COLUMN IF NOT EXISTS bio TEXT,
ADD COLUMN IF NOT EXISTS degree TEXT,
ADD COLUMN IF NOT EXISTS institution TEXT,
ADD COLUMN IF NOT EXISTS graduation_year INTEGER,
ADD COLUMN IF NOT EXISTS hourly_rate DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS website TEXT;
```

### Components to Create/Modify

| File | Action | Description |
|------|--------|-------------|
| `src/pages/BecomeTherapist.tsx` | Modify | Replace simple button with multi-step form |
| `src/components/therapist/TherapistApplicationForm.tsx` | Create | New comprehensive form component |
| `src/components/admin/TherapistApplicationsTab.tsx` | Modify | Show submitted details in review |

### Application Form Fields

**Step 1: Personal Information**
- Full Name *
- Email (pre-filled from auth)
- Phone Number
- Professional Title (e.g., "Licensed Therapist", "Clinical Psychologist")
- Website/LinkedIn (optional)

**Step 2: Professional License**
- License Type * (LMFT, LCSW, LPC, PhD, PsyD, etc.)
- License Number *
- State/Region *
- Expiration Date
- Years of Experience *

**Step 3: Education & Specialties**
- Degree
- Institution
- Graduation Year
- Specialties (multi-select from predefined list)

**Step 4: Profile Details**
- Professional Bio (textarea, 500 char max)
- Hourly Rate (optional)

### Form Validation
- Required fields: Full Name, License Type, License Number, State, Years Experience
- Email validation
- Phone number format validation
- Bio length limit

---

## 2. Fix Header Spacing on Mobile

### Current Issue
All menu items (`Resources`, `Console`, Language, Bell) are cramped in a single row with `gap-2`.

### Solution
Make the header responsive with better spacing:

**File:** `src/components/dashboard/DashboardHeader.tsx`

### Changes:

1. **Reduce trigger padding on mobile**
   - Change `px-3 py-2` to `px-2 py-1.5 md:px-3 md:py-2`

2. **Hide text labels on small screens, show icons only**
   - Add responsive classes to show dropdown text only on larger screens
   - Use icons with tooltips on mobile

3. **Adjust gap based on screen size**
   - Change `gap-2` to `gap-1 sm:gap-2`

4. **Shrink chevron on mobile**
   - Add `hidden sm:inline` to chevron icons

### Implementation:

```typescript
// Dropdown trigger - more compact on mobile
<DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary transition-colors focus:outline-none px-2 py-1.5 sm:px-3 sm:py-2 rounded-md hover:bg-accent">
  <span className="hidden sm:inline">{t('nav.resources')}</span>
  <Book className="h-4 w-4 sm:hidden" /> {/* Icon only on mobile */}
  <ChevronDown className="h-3.5 w-3.5 hidden sm:inline" />
</DropdownMenuTrigger>
```

---

## Files Summary

| File | Changes |
|------|---------|
| `src/pages/BecomeTherapist.tsx` | Add multi-step application form |
| `src/components/therapist/TherapistApplicationForm.tsx` | Create new comprehensive form |
| `src/components/admin/TherapistApplicationsTab.tsx` | Show all application details |
| `src/components/dashboard/DashboardHeader.tsx` | Responsive header spacing |
| Database Migration | Add columns to `therapist_applications` |

---

## Result After Implementation

**Therapist Application:**
- Comprehensive 4-step form collecting all professional details
- Admin can review complete applications with credentials
- Upon approval, data auto-populates therapist profile

**Header:**
- Properly spaced on all screen sizes
- Icons-only on small mobile screens
- Full labels on tablets and up
- No more cramped layout

---

## Technical Notes

### Form State Management
Use React Hook Form with Zod validation for the multi-step form:
```typescript
const applicationSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  licenseType: z.string().min(1, "License type is required"),
  licenseNumber: z.string().min(1, "License number is required"),
  licenseState: z.string().min(1, "State is required"),
  yearsExperience: z.number().min(0).max(50),
  specialties: z.array(z.string()),
  bio: z.string().max(500).optional(),
  // ... other fields
});
```

### Admin Review Enhancement
When reviewing applications, admins will see:
- Applicant's full submitted information
- License details
- Education background
- Specialties and bio
- One-click approve (creates profile with submitted data) or reject

### Data Flow on Approval
When admin approves:
1. Grant therapist role via `user_roles`
2. Update `profiles` table with therapist fields (bio, specialties, rate)
3. Create `therapist_credentials` record from application data
4. Mark application as approved
