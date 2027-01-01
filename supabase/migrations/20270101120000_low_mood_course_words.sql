-- Words in the course "Understanding Low Mood & Depression" corrected after a
-- clinician's review: no promise that activity works for everyone, that help
-- from a person is often part of it, and when rest is the right advice.
-- Safe to run more than once. Returns true when all three are in place.

UPDATE public.modules
SET content_text = replace(replace(replace(content_text,
  'But it is also the most reliable way out of a depressive low, because',
  'But it is also one of the best-tested ways to start feeling better, because'),
  'Depression usually needs active steps, not just time."',
  'Depression usually needs active steps, not just time, and often help from a doctor or therapist."'),
  'Noticing which one is happening helps decide whether to lean into the rest or gently interrupt it."',
  'Noticing which one is happening helps decide whether to lean into the rest or gently interrupt it.\n\nIf activity makes you ill for days afterwards, or you are physically unwell, follow your doctor''s advice on rest instead."')
WHERE track_id = '95500f7b-5764-466e-8e67-c5f6a6de0310';

SELECT count(*) FILTER (WHERE content_text LIKE '%best-tested ways to start feeling better%') > 0
   AND count(*) FILTER (WHERE content_text LIKE '%and often help from a doctor or therapist%') > 0
   AND count(*) FILTER (WHERE content_text LIKE '%follow your doctor''s advice on rest instead%') > 0 AS course_words_corrected
FROM public.modules WHERE track_id = '95500f7b-5764-466e-8e67-c5f6a6de0310';
