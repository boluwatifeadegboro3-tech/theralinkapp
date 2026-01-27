-- Drop the overly permissive therapist policy on clinical_assessments
DROP POLICY IF EXISTS "Therapists can view client assessments" ON public.clinical_assessments;

-- Create a secure function for therapists to access client assessments
-- This function validates the relationship and logs access to sensitive health data
CREATE OR REPLACE FUNCTION public.get_client_assessments_for_therapist(
    p_therapist_id uuid,
    p_client_id uuid
)
RETURNS TABLE (
    id uuid,
    assessment_type text,
    total_score integer,
    severity text,
    created_at timestamptz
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

    -- Log access to sensitive clinical data
    INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
    VALUES (
        'clinical_assessments',
        'THERAPIST_VIEW',
        p_client_id,
        p_therapist_id,
        jsonb_build_object(
            'access_type', 'therapist_client_view',
            'client_id', p_client_id,
            'timestamp', now()
        )
    );

    -- Return assessments WITHOUT responses (only summary data)
    RETURN QUERY
    SELECT 
        ca.id,
        ca.assessment_type,
        ca.total_score,
        ca.severity,
        ca.created_at
    FROM clinical_assessments ca
    WHERE ca.user_id = p_client_id
    ORDER BY ca.created_at DESC;
END;
$$;

-- Add comment explaining the security model
COMMENT ON FUNCTION public.get_client_assessments_for_therapist IS 'Secure function for therapists to view client assessment summaries. Validates active relationship, logs access to audit_logs, and excludes detailed responses for privacy.';

-- Add comment to the table explaining access patterns
COMMENT ON TABLE public.clinical_assessments IS 'PHQ-9, GAD-7, WHO-5 assessment results. Direct SELECT restricted to own data or admin. Therapists MUST use get_client_assessments_for_therapist() which validates relationship and logs access.';