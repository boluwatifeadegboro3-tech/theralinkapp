-- Create a secure function for admins to access subscription status with audit logging
-- This replaces direct SELECT access with a logged, accountable access pattern

CREATE OR REPLACE FUNCTION public.get_subscription_status_for_admin(
    p_user_id uuid DEFAULT NULL
)
RETURNS TABLE (
    id uuid,
    user_id uuid,
    is_subscribed boolean,
    subscription_end timestamptz,
    product_id text,
    created_at timestamptz,
    updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_admin_id uuid;
BEGIN
    -- Get the calling admin's user ID
    v_admin_id := auth.uid();
    
    -- Verify the caller is an admin
    IF NOT has_role(v_admin_id, 'admin') THEN
        RAISE EXCEPTION 'Unauthorized: Admin role required';
    END IF;

    -- Log the access to subscription data
    INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
    VALUES (
        'subscription_status',
        'ADMIN_VIEW',
        COALESCE(p_user_id, '00000000-0000-0000-0000-000000000000'::uuid),
        v_admin_id,
        jsonb_build_object(
            'access_type', CASE WHEN p_user_id IS NULL THEN 'bulk_view' ELSE 'single_user_view' END,
            'target_user_id', p_user_id,
            'timestamp', now(),
            'ip_context', 'edge_function_or_client'
        )
    );

    -- Return subscription data (excluding stripe_customer_id for extra protection)
    IF p_user_id IS NOT NULL THEN
        RETURN QUERY
        SELECT 
            ss.id,
            ss.user_id,
            ss.is_subscribed,
            ss.subscription_end,
            ss.product_id,
            ss.created_at,
            ss.updated_at
        FROM subscription_status ss
        WHERE ss.user_id = p_user_id;
    ELSE
        RETURN QUERY
        SELECT 
            ss.id,
            ss.user_id,
            ss.is_subscribed,
            ss.subscription_end,
            ss.product_id,
            ss.created_at,
            ss.updated_at
        FROM subscription_status ss
        ORDER BY ss.updated_at DESC
        LIMIT 100; -- Prevent bulk data exports
    END IF;
END;
$$;

-- Add documentation
COMMENT ON FUNCTION public.get_subscription_status_for_admin IS 'Secure admin function to view subscription status. Logs all access to audit_logs, excludes stripe_customer_id, and limits bulk queries to 100 records.';

-- Update table documentation
COMMENT ON TABLE public.subscription_status IS 'User subscription status synced from Stripe. Direct admin SELECT access is logged via RLS trigger. For programmatic admin access, use get_subscription_status_for_admin() which provides audit logging.';