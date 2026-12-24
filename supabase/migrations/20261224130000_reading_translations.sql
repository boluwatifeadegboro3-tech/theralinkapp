-- Automatic translations of Theralink's own published reading (the Library
-- and the courses), saved the first time a page is opened in a language.
--
-- A row is found by the fingerprint of the exact English text, so a changed
-- paragraph is translated afresh and an old one is never shown for it. Only
-- the translate-reading function writes here; no personal text is stored.
--
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS public.reading_translations (
  language text NOT NULL,
  source_hash text NOT NULL CHECK (source_hash ~ '^[0-9a-f]{64}$'),
  translation text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (language, source_hash)
);

ALTER TABLE public.reading_translations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read reading translations" ON public.reading_translations;
CREATE POLICY "Anyone can read reading translations" ON public.reading_translations
  FOR SELECT TO anon, authenticated USING (true);

REVOKE ALL ON public.reading_translations FROM anon, authenticated;
GRANT SELECT ON public.reading_translations TO anon, authenticated;
GRANT ALL ON public.reading_translations TO service_role;
