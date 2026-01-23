-- Drop the existing check constraint on organizations type
ALTER TABLE public.organizations 
DROP CONSTRAINT IF EXISTS organizations_type_check;

-- Add new constraint with expanded values including nhs, university, government
ALTER TABLE public.organizations 
ADD CONSTRAINT organizations_type_check 
CHECK (type = ANY (ARRAY['company'::text, 'nhs'::text, 'clinic'::text, 'university'::text, 'school'::text, 'nonprofit'::text, 'government'::text]));