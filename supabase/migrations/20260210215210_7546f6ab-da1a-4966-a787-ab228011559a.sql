ALTER TABLE public.clinical_assessments 
  DROP CONSTRAINT clinical_assessments_assessment_type_check;

ALTER TABLE public.clinical_assessments 
  ADD CONSTRAINT clinical_assessments_assessment_type_check 
  CHECK (assessment_type = ANY (ARRAY['phq9', 'gad7', 'who5']));