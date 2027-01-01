-- Nine lines in the course "Low Mood & Depression: Rebuilding Momentum",
-- reworded and approved by a clinician.
-- Safe to run more than once.
CREATE TEMP TABLE IF NOT EXISTS low_mood_lines (n int PRIMARY KEY, old_words text, new_words text);
TRUNCATE low_mood_lines;
INSERT INTO low_mood_lines VALUES
(1, 'Low mood feels permanent but is always workable.',
    'Low mood can feel permanent. It can get better, and there is help for it.'),
(2, 'You cannot wait for energy to arrive; you must create it through gentle engagement with life.',
    'Energy may not come first. For many people, one small step brings a little of it back. If you are ill or worn out, rest is right too.'),
(3, 'This sense of agency is antidepressant.',
    'Feeling that you can still do something may lift your mood a little.'),
(4, 'Progress in depression includes: eating when you do not want to, basic hygiene, not acting on dark thoughts, making it to the next day.',
    'Progress can be eating when you do not want to, washing, or making it to the next day. If you have thoughts of ending your life, tell someone today and use Get help now.'),
(5, 'Extra support becomes important when: low mood persists for weeks without improvement, functioning drops significantly, hopelessness increases, or thoughts become dark or intrusive.',
    'Talk to a doctor or therapist if low mood has lasted two weeks or more, or daily life is getting hard. If you have thoughts of ending your life or hurting yourself, get help today.'),
(6, 'Medication can address biological components.',
    'Medicine helps some people. A doctor can talk through whether it is right for you.'),
(7, 'Connection is medicine, and a therapist can help you figure out how to find any version of it that''s possible right now.',
    'Being near people can help, even a little. A therapist can help you find a way that is possible right now.'),
(8, 'If you''re in immediate crisis, contact Samaritans (116 123) or text Shout (85258).',
    'If you might act on thoughts of ending your life, call emergency services or a crisis line now. Get help now shows numbers for your country.'),
(9, 'Take your medication if you''ve been prescribed it.',
    'If you take medicine for this, keep taking it as agreed. Ask your doctor before you stop or change it.');

DO $$
DECLARE l record;
BEGIN
  FOR l IN SELECT * FROM low_mood_lines ORDER BY n LOOP
    UPDATE public.modules SET content_text = replace(content_text, l.old_words, l.new_words)
    WHERE track_id = 'ab839867-0eb7-4a27-91d8-446cb161ea1c' AND position(l.old_words IN content_text) > 0;
  END LOOP;
END $$;

