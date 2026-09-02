GRANT SELECT ON public.circles_public TO authenticated;
GRANT SELECT ON public.circles_public TO anon;

CREATE POLICY "Moderators can view all circles"
ON public.circles FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'moderator'::app_role));

CREATE POLICY "Moderators can view risk flags"
ON public.risk_flags FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'moderator'::app_role));

CREATE POLICY "Moderators can resolve risk flags"
ON public.risk_flags FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'moderator'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'moderator'::app_role));

CREATE POLICY "Moderators can view moderation logs"
ON public.moderation_logs FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'moderator'::app_role));