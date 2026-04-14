

# Fix: Add Missing Storage DELETE Policy

## What's Left

One small migration — add a DELETE policy on the `therapist-credentials` storage bucket so therapists can remove/replace their own uploaded files. The UPDATE policy was added previously but DELETE was missed.

## Changes

### Migration (1 file)

```sql
CREATE POLICY "Therapists can delete own credential documents"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'therapist-credentials'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
```

Also add the same DELETE policy for `therapist-documents` bucket if it exists and is missing one.

### Security Findings

- **Realtime channel auth**: Formally ignored (Supabase-managed schema, source tables have RLS).
- **Storage DELETE policy**: Marked as fixed once migration runs.

## Files Modified
- **New migration**: Storage DELETE policy for therapist credential/document buckets.

