-- Restrict broad profile SELECT access for therapists and moderators.
-- Therapists access connected-client profile fields via get_client_profile_for_therapist() RPC,
-- which returns only safe clinical fields (no email, lifecycle/marketing state, accreditation, etc.).
-- Moderators do not need direct profile row access; sensitive moderation flows use dedicated RPCs.
DROP POLICY IF EXISTS "Therapists can view connected client profiles" ON public.profiles;
DROP POLICY IF EXISTS "Moderators can view circle member profiles" ON public.profiles;