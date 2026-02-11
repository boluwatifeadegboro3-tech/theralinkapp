

# Fix: Admin Account Deletion Edge Function

## Root Cause

The `delete-user-account` edge function is not registered in `supabase/config.toml` with `verify_jwt = false`. This means the Supabase gateway enforces JWT verification before the request reaches the function code, returning a non-2xx error.

## Changes

### 1. Register the function in config.toml
Add the `delete-user-account` function entry with `verify_jwt = false` (the function handles its own auth internally by verifying the caller is an admin).

### 2. Update CORS headers in the edge function
The current CORS `Access-Control-Allow-Headers` is missing newer Supabase client headers that the JS SDK sends, which can cause preflight failures. Update to include all required headers.

### 3. Make audit_logs insert non-blocking
The function inserts into an `audit_logs` table before deletion. If this table doesn't exist or the insert fails, it crashes the whole function. Wrap this in a try-catch so it doesn't block the actual deletion.

### 4. Improve error handling in Admin.tsx
The current `response.error` check from `supabase.functions.invoke` may not correctly capture the error from a non-2xx response. Update to also check the response data for an error field.

---

## Technical Details

**supabase/config.toml** -- Add:
```toml
[functions.delete-user-account]
verify_jwt = false
```

**supabase/functions/delete-user-account/index.ts** -- Update CORS headers and add resilient audit logging:
- Update `Access-Control-Allow-Headers` to include all Supabase client headers
- Wrap `audit_logs` insert in try-catch
- No other logic changes needed

**src/pages/Admin.tsx** -- Improve error extraction from the edge function response to show meaningful messages instead of generic "non-2xx" errors.

