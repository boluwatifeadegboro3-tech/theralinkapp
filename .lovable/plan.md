
# Plan: Fix Therapist Discovery & Client Invite

## Problems Identified

| Issue | Root Cause | Location |
|-------|------------|----------|
| Can't see therapists | View uses `security_invoker=on`, RLS blocks access | `therapist_profiles_public` view + `profiles` RLS |
| Email lookup fails | Direct query to `profiles` table blocked by RLS | `src/pages/Therapist.tsx` line 201 |

---

## Solution Overview

### Fix 1: Add RLS Policy for Therapist Discovery

Add a new SELECT policy on the `profiles` table that allows authenticated users to view profiles where `therapist_available = true`. This enables the marketplace view to work.

```sql
CREATE POLICY "Authenticated users can view available therapists"
ON public.profiles FOR SELECT
TO authenticated
USING (therapist_available = true);
```

### Fix 2: Use Existing RPC Function for Email Lookup

A secure `lookup_profile_by_email` function already exists in the database! It:
- Only works for therapists/admins
- Returns only `id`, `email`, `nickname`
- Prevents email harvesting with exact match only

Change the invite code to use this RPC instead of direct query.

---

## Files to Modify

| File | Change |
|------|--------|
| Database migration | Add RLS policy for therapist discovery |
| `src/pages/Therapist.tsx` | Use `lookup_profile_by_email` RPC for invite |

---

## Technical Details

### Database Migration

```sql
-- Allow authenticated users to view available therapist profiles
CREATE POLICY "Authenticated users can view available therapists"
ON public.profiles FOR SELECT
TO authenticated
USING (therapist_available = true);
```

### Therapist.tsx Update

Current code (line 201):
```typescript
const { data: profileData } = await supabase
  .from('profiles')
  .select('id')
  .eq('email', email.toLowerCase().trim())
  .single();
```

Updated code:
```typescript
const { data: profileData, error: lookupError } = await supabase
  .rpc('lookup_profile_by_email', { _email: email.toLowerCase().trim() });

if (lookupError || !profileData || profileData.length === 0) {
  toast({ 
    title: "User not found", 
    description: "No user found with this email. They must sign up first.", 
    variant: "destructive" 
  });
  setInviting(false);
  return;
}

const foundUser = profileData[0];
// Then use foundUser.id instead of profileData.id
```

---

## Security Considerations

1. **Therapist Discovery Policy**: Only exposes profiles where `therapist_available = true` - therapists opt-in to being discoverable
2. **Email Lookup RPC**: Already secured - only therapists/admins can use it, returns minimal data
3. **No email exposure**: The RLS policy for therapist discovery doesn't include the email column (view already excludes it)

---

## Expected Outcome

| Feature | Before | After |
|---------|--------|-------|
| Find a Therapist | Empty results | Shows available therapists |
| Invite Client | "User not found" error | Successfully finds signed-up users |
