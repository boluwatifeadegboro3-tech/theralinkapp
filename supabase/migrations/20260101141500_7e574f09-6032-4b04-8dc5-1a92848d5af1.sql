-- Add feeling_tags column to check_ins table
ALTER TABLE public.check_ins 
ADD COLUMN feeling_tags text[] DEFAULT '{}';

-- Create user_module_bookmarks table for saving modules
CREATE TABLE public.user_module_bookmarks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  module_id uuid NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(user_id, module_id)
);

-- Enable RLS
ALTER TABLE public.user_module_bookmarks ENABLE ROW LEVEL SECURITY;

-- RLS policy for bookmarks
CREATE POLICY "Users can manage own bookmarks"
  ON public.user_module_bookmarks
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);