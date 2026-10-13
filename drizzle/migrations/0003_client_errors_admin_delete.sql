GRANT DELETE ON public.client_errors TO authenticated;
DROP POLICY IF EXISTS "Admins delete crash reports" ON public.client_errors;
CREATE POLICY "Admins delete crash reports" ON public.client_errors FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));