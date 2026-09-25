-- The client's language wasn't recorded on generated focus plans, so once a
-- plan existed for today, switching the app's language never regenerated it
-- and the AI-written steps stayed in whatever language they were first
-- generated in. Recording the language lets both the client and the edge
-- function detect the mismatch and regenerate instead of serving stale text.
ALTER TABLE public.focus_recommendations
  ADD COLUMN language TEXT NOT NULL DEFAULT 'en';
