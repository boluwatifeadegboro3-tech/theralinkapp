-- Extend user_module_bookmarks to also bookmark ad-hoc Toolkit exercises
-- (which have a stable string id like 'worry-tree', not a modules.id uuid),
-- instead of creating a parallel table for the same "save for later" concept.
-- Exactly one of module_id/tool_type is set per row.

ALTER TABLE public.user_module_bookmarks
  ALTER COLUMN module_id DROP NOT NULL,
  ADD COLUMN tool_type text;

ALTER TABLE public.user_module_bookmarks
  ADD CONSTRAINT user_module_bookmarks_target_check
  CHECK ((module_id IS NOT NULL) <> (tool_type IS NOT NULL));

-- module_id already has UNIQUE(user_id, module_id) from its creating
-- migration; tool_type needs the equivalent so the same exercise can't be
-- bookmarked twice.
CREATE UNIQUE INDEX user_module_bookmarks_user_tool_type_key
  ON public.user_module_bookmarks (user_id, tool_type)
  WHERE tool_type IS NOT NULL;
