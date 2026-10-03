-- The connection-request inbox list (SessionRequestsCard.tsx) only showed a
-- client's display name per row; age range and what they're looking for
-- help with were only visible after opening the per-request preview dialog
-- (get_client_request_preview), forcing a therapist to click into every
-- single pending request just to triage which ones to look at first. This
-- adds age_range and a single top_goal (first of support_goals /
-- custom_onboarding_goals / onboarding_goals, matching the same preference
-- order get_client_request_preview's caller already uses) to the existing
-- get_requester_display_names RPC so the inbox row can show both without
-- any new round trips. Same access scope as before (a requester whose
-- client_requests or therapist_clients row names the caller as therapist).
--
-- Adding output columns changes the return type, so this requires
-- DROP + CREATE rather than CREATE OR REPLACE.

DROP FUNCTION IF EXISTS public.get_requester_display_names(uuid[]);

CREATE FUNCTION public.get_requester_display_names(_client_ids uuid[])
RETURNS TABLE (id uuid, display_name text, age_range text, top_goal text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT p.id,
         coalesce(nullif(p.public_display_name, ''), nullif(p.nickname, ''), 'Client') AS display_name,
         p.age_range,
         (
           SELECT g FROM unnest(
             coalesce(p.support_goals, '{}'::text[])
             || coalesce(p.custom_onboarding_goals, '{}'::text[])
             || coalesce(p.onboarding_goals, '{}'::text[])
           ) AS g
           WHERE g IS NOT NULL AND g <> ''
           LIMIT 1
         ) AS top_goal
  FROM public.profiles p
  WHERE p.id = ANY(coalesce(_client_ids, '{}'::uuid[]))
    AND (
      EXISTS (
        SELECT 1 FROM public.client_requests cr
        WHERE cr.client_user_id = p.id AND cr.therapist_user_id = auth.uid()
      )
      OR EXISTS (
        SELECT 1 FROM public.therapist_clients tc
        WHERE tc.client_user_id = p.id AND tc.therapist_user_id = auth.uid()
      )
    );
$$;

GRANT EXECUTE ON FUNCTION public.get_requester_display_names(uuid[]) TO authenticated;
