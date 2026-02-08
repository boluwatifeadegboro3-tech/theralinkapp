
# Plan: Fix Three Issues - Specialties, Connection RLS, and Contact Email and make the search button in the find your therapist section search without glitching because when i type a letter i'll have to wait before i type another

## Issues Identified

| Issue | Root Cause | Solution |
|-------|------------|----------|
| Specialties clicking causes "React error #185" | Double event firing - both `div.onClick` and `Checkbox.onCheckedChange` call `toggleSpecialty` | Remove `onCheckedChange` from Checkbox (keep parent click handler) |
| "new row violates row-level security" on connection request | RLS INSERT policy only allows therapists to create records, not clients | Add new RLS policy allowing clients to request connections |
| Enterprise contact email wrong | Currently `enterprise@theralink.app` | Change to `theralinkappp@gmail.com` |

---

## Fix 1: Specialties Double-Click Bug

**File**: `src/components/therapist/TherapistApplicationForm.tsx`

**Problem**: When clicking a specialty, both the parent `div` click handler AND the `Checkbox onCheckedChange` fire, causing double-toggle (select then immediately deselect).

**Current Code** (lines 428-432):
```tsx
onClick={() => toggleSpecialty(specialty)}
>
  <Checkbox
    checked={selectedSpecialties.includes(specialty)}
    onCheckedChange={() => toggleSpecialty(specialty)}  // <-- CAUSES DOUBLE FIRE
  />
```

**Fixed Code**:
```tsx
onClick={() => toggleSpecialty(specialty)}
>
  <Checkbox
    checked={selectedSpecialties.includes(specialty)}
    // Remove onCheckedChange - parent div handles click
  />
```

Also need to stop event propagation if clicking directly on checkbox:
```tsx
<Checkbox
  checked={selectedSpecialties.includes(specialty)}
  onCheckedChange={(e) => e.stopPropagation()}
/>
```

---

## Fix 2: RLS Policy for Client Connection Requests

**Problem**: The current INSERT policy only allows therapists to create `therapist_clients` records:
```sql
-- Current policy (therapist-only)
with_check: (auth.uid() = therapist_user_id) AND has_role(auth.uid(), 'therapist')
```

**Solution**: Add a new RLS policy that allows clients to insert connection requests.

**New Policy**:
```sql
CREATE POLICY "Clients can request connection to therapists"
ON public.therapist_clients
FOR INSERT
WITH CHECK (
  auth.uid() = client_user_id 
  AND status = 'pending'
);
```

This allows authenticated users to:
- Create a connection request where they are the client
- Only with status 'pending' (prevents self-approving)

---

## Fix 3: Enterprise Contact Email

**File**: `src/pages/EnterpriseSetup.tsx`

**Current** (line 553):
```tsx
href="mailto:enterprise@theralink.app?subject=Custom Enterprise Inquiry"
```

**Fixed**:
```tsx
href="mailto:theralinkappp@gmail.com?subject=Custom Enterprise Inquiry"
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/therapist/TherapistApplicationForm.tsx` | Fix double-click on Checkbox component |
| `src/pages/EnterpriseSetup.tsx` | Update contact email to `theralinkappp@gmail.com` |
| Database | Add RLS policy for client connection requests |

---

## Technical Details

### Checkbox Fix Explanation

The Radix UI Checkbox component fires `onCheckedChange` when clicked. Since the parent `div` also has an `onClick` handler, clicking anywhere in the specialty box causes:
1. Parent div onClick → toggleSpecialty() → specialty selected
2. Checkbox onCheckedChange → toggleSpecialty() → specialty deselected

The fix removes the `onCheckedChange` handler and relies solely on the parent div's click handler. Alternatively, stop propagation to prevent bubbling.

### RLS Policy Rationale

The new policy ensures:
- Only the user themselves can create a request (they must be the `client_user_id`)
- Requests can only be created with `pending` status
- The therapist must then accept/approve (handled by existing update policies)

---

## Expected Results

| Issue | Before | After |
|-------|--------|-------|
| Specialty selection | Immediately deselects on click | Toggles correctly |
| Connection request | RLS error when client tries to connect | Request created successfully |
| Enterprise contact | Wrong email | Correct email `theralinkappp@gmail.com` |
