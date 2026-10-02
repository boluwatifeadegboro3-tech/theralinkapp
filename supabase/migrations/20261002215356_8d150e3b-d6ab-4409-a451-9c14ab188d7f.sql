CREATE TABLE public.client_errors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid DEFAULT auth.uid(),
  boundary text NOT NULL,
  message text,
  pathname text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.client_errors TO anon, authenticated;
GRANT ALL ON public.client_errors TO service_role;
ALTER TABLE public.client_errors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can report a crash" ON public.client_errors FOR INSERT TO anon, authenticated
  WITH CHECK (char_length(boundary) <= 20 AND char_length(coalesce(message,'')) <= 2000 AND (user_id IS NULL OR user_id = auth.uid()));
CREATE POLICY "Admins read crash reports" ON public.client_errors FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
GRANT SELECT ON public.client_errors TO authenticated;