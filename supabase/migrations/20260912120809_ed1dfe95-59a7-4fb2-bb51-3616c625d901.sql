-- Move citext extension from public to extensions schema (linter: extension in public)
ALTER EXTENSION citext SET SCHEMA extensions;

-- record_signup_attribution checks auth.uid() internally and returns void if null;
-- anon EXECUTE is unnecessary since the function does nothing without auth.
REVOKE EXECUTE ON FUNCTION public.record_signup_attribution(text, text, text, text, text, text, text, text) FROM anon;