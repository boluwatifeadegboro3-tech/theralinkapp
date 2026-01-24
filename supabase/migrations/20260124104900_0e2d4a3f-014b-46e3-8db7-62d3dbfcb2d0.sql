-- Create organization_departments table for team grouping
CREATE TABLE IF NOT EXISTS public.organization_departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Add department_id to organization_members
ALTER TABLE public.organization_members 
ADD COLUMN IF NOT EXISTS department_id UUID REFERENCES public.organization_departments(id) ON DELETE SET NULL;

-- Add stripe_customer_id to organization_licenses for billing portal
ALTER TABLE public.organization_licenses 
ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT;

-- Enable RLS on organization_departments
ALTER TABLE public.organization_departments ENABLE ROW LEVEL SECURITY;

-- RLS policies for organization_departments
CREATE POLICY "Org members can view departments" ON public.organization_departments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.organization_members om 
      WHERE om.organization_id = organization_departments.organization_id 
      AND om.user_id = auth.uid()
    )
  );

CREATE POLICY "Org admins can manage departments" ON public.organization_departments
  FOR ALL USING (is_org_admin(organization_id, auth.uid()));

-- Create storage bucket for organization logos
INSERT INTO storage.buckets (id, name, public) 
VALUES ('organization-logos', 'organization-logos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policy for org admins to manage logos
CREATE POLICY "Org admins can manage logos" ON storage.objects
  FOR ALL USING (
    bucket_id = 'organization-logos'
  )
  WITH CHECK (
    bucket_id = 'organization-logos'
  );

-- Create table for message notifications tracking
CREATE TABLE IF NOT EXISTS public.message_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  message_type TEXT NOT NULL, -- 'therapist_client', 'system'
  reference_id UUID, -- ID of the message or conversation
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on message_notifications
ALTER TABLE public.message_notifications ENABLE ROW LEVEL SECURITY;

-- RLS policies for message_notifications
CREATE POLICY "Users can view own notifications" ON public.message_notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" ON public.message_notifications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications" ON public.message_notifications
  FOR INSERT WITH CHECK (true);

-- Enable realtime for message notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.message_notifications;