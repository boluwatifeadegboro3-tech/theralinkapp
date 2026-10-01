-- Uncaught client-side errors (both the per-page boundary and the root
-- router errorElement) previously only went to console.error, so a crash
-- that happened to a real visitor left no trace to investigate afterward.
-- Write-only from the client: anyone (including a logged-out visitor, since
-- the root-level boundary can catch errors before auth has even resolved)
-- can insert their own crash report, nobody can read them back from the
-- client - that's for staff via the dashboard/service role only.
CREATE TABLE public.client_errors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  boundary text NOT NULL, -- 'route' | 'page' | 'root'
  message text,
  pathname text,
  user_agent text
);

ALTER TABLE public.client_errors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can report a client error"
  ON public.client_errors FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can view client errors"
  ON public.client_errors FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
