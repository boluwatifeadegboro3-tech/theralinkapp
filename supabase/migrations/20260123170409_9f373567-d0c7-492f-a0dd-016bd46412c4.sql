-- Create clinical_assessments table for PHQ-9 and GAD-7 tracking
CREATE TABLE public.clinical_assessments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  assessment_type TEXT NOT NULL CHECK (assessment_type IN ('phq9', 'gad7')),
  total_score INTEGER NOT NULL CHECK (total_score >= 0),
  severity TEXT NOT NULL CHECK (severity IN ('minimal', 'mild', 'moderate', 'moderately_severe', 'severe')),
  responses JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for efficient querying
CREATE INDEX idx_clinical_assessments_user_id ON public.clinical_assessments(user_id);
CREATE INDEX idx_clinical_assessments_type ON public.clinical_assessments(assessment_type);
CREATE INDEX idx_clinical_assessments_created_at ON public.clinical_assessments(created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.clinical_assessments ENABLE ROW LEVEL SECURITY;

-- Users can view their own assessments
CREATE POLICY "Users can view own assessments"
ON public.clinical_assessments
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own assessments
CREATE POLICY "Users can insert own assessments"
ON public.clinical_assessments
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Therapists can view their clients' assessments
CREATE POLICY "Therapists can view client assessments"
ON public.clinical_assessments
FOR SELECT
USING (therapist_can_view_client(auth.uid(), user_id));

-- Admins can view all assessments
CREATE POLICY "Admins can view all assessments"
ON public.clinical_assessments
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));