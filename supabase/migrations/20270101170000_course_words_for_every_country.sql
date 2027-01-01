-- Course lines that only made sense in the UK, reworded for readers anywhere.
-- NHS pages named as sources under a lesson stay as they are.
-- Safe to run more than once.
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (1, 'If you''re in danger, 999.', 'If you''re in danger now, call your local emergency number.'),
    (2, 'services like Relate or your GP can', 'a relationship counsellor or your doctor can'),
    (3, 'health visitor, or the NHS for', 'nurse, or a local health service for'),
    (4, 'health visitor', 'nurse'),
    (5, 'e.g., NHS website,', 'e.g., a national health website,'),
    (6, 'Focus on reputable sources like NHS (NHS inform: Understanding your diagnosis) or NICE guidelines, which',
        'Focus on trusted sources, like a national health service or your clinic, which')
  ) AS v(n, old_words, new_words) ORDER BY n
  LOOP
    UPDATE public.modules SET content_text = replace(content_text, r.old_words, r.new_words)
    WHERE position(r.old_words IN content_text) > 0;
  END LOOP;
  UPDATE public.modules SET content_text = regexp_replace(content_text, '\mGP\M', 'doctor', 'g')
  WHERE content_text ~ '\mGP\M';
  UPDATE public.modules SET content_text = regexp_replace(content_text, '\mGPs\M', 'doctors', 'g')
  WHERE content_text ~ '\mGPs\M';
END $$;
