-- Make the organization-logos bucket private to enforce RLS SELECT policy
UPDATE storage.buckets SET public = false WHERE id = 'organization-logos';