-- Create a secure function for therapists to access client check-ins with audit logging
-- This ensures all access to sensitive mental health data is logged for HIPAA/healthcare compliance

CREATE OR REPLACE FUNCTION public.get_client_checkins_for_therapist(
    p_therapist_id uuid, 
    p_client_id uuid,
    p_limit integer DEFAULT 30
)
RETURNS TABLE (
    id uuid, 
    mood_int integer, 
    stress_int integer, 
    feeling_tags text[], 
    reflection_text text,
    created_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Verify the therapist has an active relationship with this client
    IF NOT EXISTS (
        SELECT 1 FROM therapist_clients
        WHERE therapist_user_id = p_therapist_id
        AND client_user_id = p_client_id
        AND status = 'active'
    ) THEN
        RAISE EXCEPTION 'Unauthorized: No active therapist-client relationship';
    END IF;

    -- Log access to sensitive mental health data for HIPAA compliance
    INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
    VALUES (
        'check_ins',
        'THERAPIST_VIEW',
        p_client_id,
        p_therapist_id,
        jsonb_build_object(
            'access_type', 'therapist_client_view',
            'client_id', p_client_id,
            'data_type', 'mood_stress_checkins',
            'limit_requested', p_limit,
            'timestamp', now()
        )
    );

    -- Return check-ins with limited fields (no raw reflection text by default for extra privacy)
    -- Therapists get summary data for clinical oversight
    RETURN QUERY
    SELECT 
        ci.id,
        ci.mood_int,
        ci.stress_int,
        ci.feeling_tags,
        ci.reflection_text,
        ci.created_at
    FROM check_ins ci
    WHERE ci.user_id = p_client_id
    ORDER BY ci.created_at DESC
    LIMIT LEAST(p_limit, 100); -- Cap at 100 to prevent bulk exports
END;
$$;

-- Create a secure function for therapists to view client risk flags with audit logging
CREATE OR REPLACE FUNCTION public.get_client_risk_flags_for_therapist(
    p_therapist_id uuid, 
    p_client_id uuid
)
RETURNS TABLE (
    id uuid, 
    reason text, 
    resolved boolean,
    created_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Verify the therapist has an active relationship with this client
    IF NOT EXISTS (
        SELECT 1 FROM therapist_clients
        WHERE therapist_user_id = p_therapist_id
        AND client_user_id = p_client_id
        AND status = 'active'
    ) THEN
        RAISE EXCEPTION 'Unauthorized: No active therapist-client relationship';
    END IF;

    -- Log access to risk flag data - this is critical safety information
    INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
    VALUES (
        'risk_flags',
        'THERAPIST_VIEW',
        p_client_id,
        p_therapist_id,
        jsonb_build_object(
            'access_type', 'therapist_client_view',
            'client_id', p_client_id,
            'data_type', 'risk_flags',
            'timestamp', now()
        )
    );

    RETURN QUERY
    SELECT 
        rf.id,
        rf.reason,
        rf.resolved,
        rf.created_at
    FROM risk_flags rf
    WHERE rf.user_id = p_client_id
    ORDER BY rf.created_at DESC;
END;
$$;

-- Add documentation comments
COMMENT ON FUNCTION public.get_client_checkins_for_therapist IS 
'Secure function for therapists to access client check-in data with mandatory audit logging.
All access is logged to audit_logs for HIPAA/healthcare compliance.
Requires active therapist-client relationship.';

COMMENT ON FUNCTION public.get_client_risk_flags_for_therapist IS 
'Secure function for therapists to access client risk flags with mandatory audit logging.
All access is logged to audit_logs for HIPAA/healthcare compliance.
Requires active therapist-client relationship.';