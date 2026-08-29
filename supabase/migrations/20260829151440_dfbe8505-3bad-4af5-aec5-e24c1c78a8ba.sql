-- Safeguarding writes move server-side. Reversible:
-- CREATE POLICY "Users can insert own risk flags" ON public.risk_flags FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert own risk flags" ON public.risk_flags;
GRANT ALL ON public.risk_flags TO service_role;