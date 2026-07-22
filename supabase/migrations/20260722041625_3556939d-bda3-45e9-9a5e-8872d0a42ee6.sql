
CREATE INDEX IF NOT EXISTS idx_reflections_user_created ON public.reflections (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_check_ins_user_created ON public.check_ins (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pulse_responses_user_created ON public.pulse_responses (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_insights_user_created ON public.ai_insights (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_therapist_clients_therapist_status ON public.therapist_clients (therapist_user_id, status);
CREATE INDEX IF NOT EXISTS idx_notifications_user_created ON public.notifications (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications (user_id, read_at) WHERE read_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_risk_flags_user_created ON public.risk_flags (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tcm_pair_created ON public.therapist_client_messages (therapist_client_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wellbeing_dimensions_user ON public.wellbeing_dimensions (user_id, dimension);
