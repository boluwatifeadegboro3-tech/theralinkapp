ALTER TABLE public.focus_recommendations DROP CONSTRAINT IF EXISTS focus_recommendations_slot_check;
ALTER TABLE public.focus_recommendations
  ADD CONSTRAINT focus_recommendations_slot_check
  CHECK (slot ~ '^(right_now|later_today|this_afternoon|tonight|extra_[1-9][0-9]*)$');