-- Extend module_feedback to also capture "Was this helpful?" responses for
-- ad-hoc Toolkit exercises (stable string id like 'worry-tree', not a
-- modules.id uuid), reusing its shape instead of a parallel table. Same
-- nullable-column + CHECK pattern as user_module_bookmarks. No new unique
-- constraint: like existing module feedback, a person can give feedback on
-- the same exercise more than once across sessions.

ALTER TABLE public.module_feedback
  ALTER COLUMN module_id DROP NOT NULL,
  ADD COLUMN tool_type text;

ALTER TABLE public.module_feedback
  ADD CONSTRAINT module_feedback_target_check
  CHECK ((module_id IS NOT NULL) <> (tool_type IS NOT NULL));
