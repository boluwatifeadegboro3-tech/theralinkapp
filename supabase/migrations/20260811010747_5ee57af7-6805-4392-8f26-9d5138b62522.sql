CREATE TABLE public.dismissals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  surface TEXT NOT NULL,
  item_key TEXT NOT NULL,
  resolution TEXT NOT NULL DEFAULT 'dismissed',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, surface, item_key)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dismissals TO authenticated;
GRANT ALL ON public.dismissals TO service_role;

ALTER TABLE public.dismissals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own dismissals"
ON public.dismissals FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_dismissals_user_surface ON public.dismissals (user_id, surface);

CREATE TRIGGER update_dismissals_updated_at
BEFORE UPDATE ON public.dismissals
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();