

# Plan: Fix Organization Member Removal to Fully Revoke Premium Access

## Root Cause

When an admin removes a user from an organization via `OrgMemberList.tsx`, two things happen:
1. The `organization_members` row is deleted (succeeds)
2. The `profiles.organization_id` is set to `null` (silently fails due to RLS -- admins can't update another user's profile)

The `useSubscription` hook only checks `profile.organization_id` + valid license to determine `isOrgMember`. Since `organization_id` remains set, the removed user keeps premium access indefinitely.

## Fix: Two-Part Solution

### Part 1: Database Trigger (Automatic Cleanup)

Create a Postgres trigger that automatically clears `profiles.organization_id` whenever an `organization_members` row is deleted. This runs at the database level with full privileges, bypassing RLS.

```sql
CREATE OR REPLACE FUNCTION clear_org_id_on_member_removal()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE profiles
  SET organization_id = NULL
  WHERE id = OLD.user_id
    AND organization_id = OLD.organization_id;
  RETURN OLD;
END;
$$;

CREATE TRIGGER on_org_member_removed
  AFTER DELETE ON organization_members
  FOR EACH ROW
  EXECUTE FUNCTION clear_org_id_on_member_removal();
```

This ensures that no matter how a member is removed (admin UI, direct DB, edge function), the profile is always cleaned up.

### Part 2: Double-Check in useSubscription

Update `useSubscription` to also verify the user has an actual `organization_members` row, not just a stale `organization_id` on their profile. This adds defense-in-depth.

In `src/hooks/useSubscription.ts`, update the org license check (lines 63-82):

```typescript
const checkOrgLicense = async () => {
  // Verify user actually has an organization_members row
  const { data: membership } = await supabase
    .from('organization_members')
    .select('id')
    .eq('user_id', user.id)
    .eq('organization_id', profile.organization_id)
    .maybeSingle();

  if (!membership) {
    setIsOrgMember(false);
    return;
  }

  // Then check for valid license
  const { data } = await supabase
    .from('organization_licenses')
    .select('expires_at')
    .eq('organization_id', profile.organization_id)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();

  setIsOrgMember(!!data);
};
```

### Part 3: Remove Redundant Profile Update from OrgMemberList

Since the trigger handles clearing `organization_id`, remove the manual (and broken) profile update from `OrgMemberList.tsx` (lines 63-66). The member row deletion alone will trigger the automatic cleanup.

### Part 4: Fix Existing Stale Data

Run a one-time data fix to clear `organization_id` for users who have it set but no matching `organization_members` row:

```sql
UPDATE profiles p
SET organization_id = NULL
WHERE organization_id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM organization_members om
    WHERE om.user_id = p.id
      AND om.organization_id = p.organization_id
  );
```

## Summary

| Change | Purpose |
|--------|---------|
| Database trigger on `organization_members` DELETE | Automatically clears `organization_id` from profile when member row is removed |
| `useSubscription.ts` -- verify `organization_members` row | Defense-in-depth: prevents stale `organization_id` from granting premium |
| `OrgMemberList.tsx` -- remove broken manual profile update | Cleanup; trigger handles this now |
| One-time data fix SQL | Fix existing users with stale `organization_id` |
