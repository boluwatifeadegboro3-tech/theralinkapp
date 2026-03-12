
## Root Cause

The `profiles` table has a foreign key `profiles_organization_id_fkey` pointing to `organizations` with `ON DELETE NO ACTION` (confdeltype = 'a'). All other org-related tables already use CASCADE. When the edge function deletes the organization record last, Postgres rejects it because some profiles still have `organization_id` set to that org.

The edge function does try to clear profiles, but it does so **after** deleting members. The `clear_org_id_on_member_removal` trigger fires per-member-deletion and nullifies `profiles.organization_id` — however that trigger runs *inside* the same transaction context as the JS awaits, and any race or missing members could leave some profiles unreset.

## Fix: Two-part

### 1. Database migration — Change the FK on profiles to ON DELETE SET NULL
Drop the existing `profiles_organization_id_fkey` and recreate it with `ON DELETE SET NULL`. This means if an org is ever deleted, Postgres automatically nullifies the `organization_id` on all linked profiles — a permanent safety net.

```sql
ALTER TABLE public.profiles
  DROP CONSTRAINT profiles_organization_id_fkey;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_organization_id_fkey
  FOREIGN KEY (organization_id)
  REFERENCES public.organizations(id)
  ON DELETE SET NULL;
```

### 2. Edge function fix — Clear profiles BEFORE deleting the org
Move the `profiles` cleanup to happen *before* the final `organizations` delete, not after members are removed. This ensures profiles are always cleared regardless of the FK change:

```
Current order:
  1. Delete members (trigger fires → clears some profiles)
  2. Delete departments
  3. Delete licenses
  4. Delete invite codes
  5. Clear profiles manually ← AFTER org still exists but constraint blocks deletion
  6. Delete org ← FAILS because profiles.organization_id still has references

Fixed order:
  1. Clear profiles.organization_id for all members
  2. Delete members
  3. Delete departments / licenses / invite codes
  4. Delete org ← Now succeeds, profiles already cleared
```

## Files Changed

| Change | Details |
|---|---|
| Database migration | Alter `profiles_organization_id_fkey` to `ON DELETE SET NULL` |
| `supabase/functions/delete-organization/index.ts` | Move profile clearing to step 1, before member deletion |
