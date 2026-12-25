-- Saved translations are looked up by the fingerprint of the English text a
-- page is showing, never listed. The open "read everything" rule is removed:
-- a translation is returned only to someone who already holds its English.
--
-- Safe to run more than once.

CREATE OR REPLACE FUNCTION public.get_reading_translations(p_language text, p_hashes text[])
RETURNS TABLE (source_hash text, translation text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT t.source_hash, t.translation
  FROM public.reading_translations t
  WHERE t.language = p_language
    AND t.source_hash = ANY (p_hashes[1:100]);
$$;

REVOKE ALL ON FUNCTION public.get_reading_translations(text, text[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_reading_translations(text, text[]) TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "Anyone can read reading translations" ON public.reading_translations;
REVOKE ALL ON public.reading_translations FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.reading_translations TO service_role;
