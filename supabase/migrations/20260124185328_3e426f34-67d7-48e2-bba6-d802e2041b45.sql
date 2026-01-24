-- Drop existing constraints
ALTER TABLE organization_licenses 
DROP CONSTRAINT IF EXISTS organization_licenses_billing_period_check;

ALTER TABLE organization_licenses 
DROP CONSTRAINT IF EXISTS organization_licenses_license_type_check;

-- Recreate with additional values for admin free access
ALTER TABLE organization_licenses 
ADD CONSTRAINT organization_licenses_billing_period_check 
CHECK (billing_period = ANY (ARRAY['monthly'::text, 'annual'::text, 'free'::text]));

ALTER TABLE organization_licenses 
ADD CONSTRAINT organization_licenses_license_type_check 
CHECK (license_type = ANY (ARRAY['standard'::text, 'premium'::text, 'enterprise'::text, 'admin_free'::text]));