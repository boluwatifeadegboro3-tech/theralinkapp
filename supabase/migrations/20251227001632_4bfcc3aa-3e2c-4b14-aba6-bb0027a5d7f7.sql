-- Create agenda_templates table
CREATE TABLE public.agenda_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agenda_title TEXT NOT NULL,
  objective TEXT NOT NULL,
  agenda_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  moderator_prompts JSONB DEFAULT '[]'::jsonb,
  guided_exercise TEXT,
  red_flags_to_watch JSONB DEFAULT '[]'::jsonb,
  phase TEXT NOT NULL DEFAULT 'phase_1',
  topic_category TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.agenda_templates ENABLE ROW LEVEL SECURITY;

-- Everyone can view agenda templates
CREATE POLICY "Everyone can view agenda templates"
ON public.agenda_templates
FOR SELECT
USING (true);

-- Admins can manage agenda templates
CREATE POLICY "Admins can manage agenda templates"
ON public.agenda_templates
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Add agenda_template_id to circles
ALTER TABLE public.circles
ADD COLUMN agenda_template_id UUID REFERENCES public.agenda_templates(id);