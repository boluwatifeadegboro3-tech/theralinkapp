create policy "Therapists can view connected client insights"
on public.ai_insights
for select
to authenticated
using (public.therapist_can_view_client(auth.uid(), user_id));