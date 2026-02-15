

# Plan: Fix Enterprise License Check, Logo Upload, Admin Seat Exclusion, and Auto Feature Unlock

## Issues Identified

### 1. "This organization does not have a valid license" error on Join (Screenshot)
**Root Cause**: When a user tries to join with invite code LLFUM2W9, the `handleJoinWithCode` function in `EnterpriseSetup.tsx` queries `organization_licenses` (line 294-298) to check seat availability. However, the RLS policies on `organization_licenses` only allow **app admins** and **org admins** to SELECT. The joining user is neither -- they're not yet a member. So the query returns null, triggering the "does not have a valid license" error.

**Fix**: Add an RLS policy on `organization_licenses` allowing any authenticated user to SELECT. This is safe because the table only contains non-sensitive organizational metadata (seat counts, license type).

### 2. "Failed to upload logo" error
**Root Cause**: The storage bucket `organization-logos` was made **private** in a recent migration. The INSERT and UPDATE storage policies require the user to be an org admin with `(storage.foldername(name))[1] = o.id::text`. However, the policies join `organization_members` to `organizations`, and the RLS on `organization_members` itself may block this nested check. Additionally, for `upsert: true` (used in the upload code), the user needs BOTH INSERT and UPDATE policies to pass, PLUS a SELECT policy to check existence.

**Fix**: Simplify the storage policy approach -- since the bucket is private and we use signed URLs for reading, create a single permissive storage policy for org admins that covers all operations, using `is_org_admin()` security definer function to avoid RLS recursion.

### 3. Admin should NOT count toward seat number
**Root Cause**: In `verify-enterprise-payment/index.ts` (line 152), `used_seats` is set to `1` when the org is created (counting the admin). In `handleJoinWithCode`, it increments `used_seats` for each new member. The admin should be excluded.

**Fix**:
- Change `used_seats: 1` to `used_seats: 0` in `verify-enterprise-payment/index.ts`
- Change `used_seats: 1` to `used_seats: 0` in `create-free-enterprise` edge function (if applicable)
- Update the seat display in the Enterprise portal to show only non-admin members in the count

### 4. Features must auto-open on payment (therapist or enterprise)
**Root Cause**: The `useSubscription` hook checks `isOrgMember` by querying `organization_licenses` with `gt('expires_at', now())`. But the same RLS issue applies -- regular org members can't SELECT from `organization_licenses`. So `isOrgMember` always resolves to `false` for non-admin members.

**Fix**: The RLS policy fix from issue #1 will also fix this. Once authenticated users can SELECT from `organization_licenses`, the `useSubscription` hook will correctly detect org membership and grant premium access automatically.

---

## Technical Changes

### Database Migration (single migration)
```sql
-- 1. Allow authenticated users to read organization licenses (needed for join flow + subscription check)
CREATE POLICY "Authenticated users can read licenses"
ON public.organization_licenses FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);

-- 2. Fix storage policies for logo upload (replace existing problematic policies)
DROP POLICY IF EXISTS "Org admins can upload org logos" ON storage.objects;
DROP POLICY IF EXISTS "Org admins can update own org logos" ON storage.objects;
DROP POLICY IF EXISTS "Org admins can delete own org logos" ON storage.objects;

-- Recreate with is_org_admin() security definer to avoid RLS recursion
CREATE POLICY "Org admins can upload org logos" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'organization-logos'
  AND is_org_admin(
    ((storage.foldername(name))[1])::uuid,
    auth.uid()
  )
);

CREATE POLICY "Org admins can update own org logos" ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket_id = 'organization-logos'
  AND is_org_admin(
    ((storage.foldername(name))[1])::uuid,
    auth.uid()
  )
);

CREATE POLICY "Org admins can delete own org logos" ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'organization-logos'
  AND is_org_admin(
    ((storage.foldername(name))[1])::uuid,
    auth.uid()
  )
);
```

### Edge Function Changes

**`supabase/functions/verify-enterprise-payment/index.ts`** (line 152):
- Change `used_seats: 1` to `used_seats: 0` (admin not counted)

**`supabase/functions/create-free-enterprise/index.ts`** (if it similarly sets `used_seats: 1`):
- Change to `used_seats: 0`

### Frontend Changes

**`src/pages/EnterpriseSetup.tsx`**:
- In `handleJoinWithCode`, the license check will now work because authenticated users can read `organization_licenses`
- No code changes needed here -- the RLS fix resolves the "invalid license" error

**`src/pages/Enterprise.tsx`** (seat display):
- Update the license seat display to clarify admin is excluded: show "(admin excluded)" or similar in the seat count text

### Files Changed Summary

| File | Change |
|------|--------|
| Database migration (new) | Add SELECT policy on organization_licenses; fix storage policies for logo upload |
| `supabase/functions/verify-enterprise-payment/index.ts` | Change `used_seats: 1` to `used_seats: 0` |
| `supabase/functions/create-free-enterprise/index.ts` | Change `used_seats: 1` to `used_seats: 0` (if applicable) |
| `src/pages/Enterprise.tsx` | Update seat count display to note admin exclusion |

