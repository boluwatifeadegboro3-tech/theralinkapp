-- Phase 1.2: Foundation Tables

-- Therapist-Client Relationships
CREATE TABLE therapist_clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  client_user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'paused', 'ended')),
  invited_at timestamptz DEFAULT now(),
  connected_at timestamptz,
  settings jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  UNIQUE(therapist_user_id, client_user_id)
);

ALTER TABLE therapist_clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapists can view own clients"
ON therapist_clients FOR SELECT
USING (auth.uid() = therapist_user_id);

CREATE POLICY "Clients can view own therapist connections"
ON therapist_clients FOR SELECT
USING (auth.uid() = client_user_id);

CREATE POLICY "Therapists can create client invitations"
ON therapist_clients FOR INSERT
WITH CHECK (auth.uid() = therapist_user_id AND has_role(auth.uid(), 'therapist'));

CREATE POLICY "Therapists can update own client relationships"
ON therapist_clients FOR UPDATE
USING (auth.uid() = therapist_user_id);

CREATE POLICY "Clients can update own connection status"
ON therapist_clients FOR UPDATE
USING (auth.uid() = client_user_id);

CREATE POLICY "Therapists can remove clients"
ON therapist_clients FOR DELETE
USING (auth.uid() = therapist_user_id);

-- Therapist Assignments (Homework)
CREATE TABLE therapist_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  assignment_type TEXT NOT NULL CHECK (assignment_type IN ('track', 'module', 'skill', 'journal_prompt', 'custom')),
  assignment_id uuid,
  title TEXT NOT NULL,
  instructions TEXT,
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'started', 'completed', 'skipped')),
  completed_at timestamptz,
  client_notes TEXT,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE therapist_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapists can manage assignments for their clients"
ON therapist_assignments FOR ALL
USING (
  auth.uid() = therapist_id AND
  EXISTS (
    SELECT 1 FROM therapist_clients
    WHERE therapist_user_id = auth.uid()
    AND client_user_id = therapist_assignments.client_id
    AND status = 'active'
  )
);

CREATE POLICY "Clients can view own assignments"
ON therapist_assignments FOR SELECT
USING (auth.uid() = client_id);

CREATE POLICY "Clients can update assignment status"
ON therapist_assignments FOR UPDATE
USING (auth.uid() = client_id);

-- Organizations (Enterprise)
CREATE TABLE organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'company' CHECK (type IN ('company', 'clinic', 'school', 'nonprofit')),
  logo_url TEXT,
  settings jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage all organizations"
ON organizations FOR ALL
USING (has_role(auth.uid(), 'admin'));

-- Organization Members
CREATE TABLE organization_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'manager', 'member')),
  joined_at timestamptz DEFAULT now(),
  UNIQUE(organization_id, user_id)
);

ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage all org members"
ON organization_members FOR ALL
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Members can view own org membership"
ON organization_members FOR SELECT
USING (auth.uid() = user_id);

-- Add org view policy after members table exists
CREATE POLICY "Enterprise admins can view own organization"
ON organizations FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM organization_members
    WHERE organization_id = organizations.id
    AND user_id = auth.uid()
  )
);

CREATE POLICY "Org admins can manage own org members"
ON organization_members FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM organization_members om
    WHERE om.organization_id = organization_members.organization_id
    AND om.user_id = auth.uid()
    AND om.role = 'admin'
  )
);

-- Organization Licenses
CREATE TABLE organization_licenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  license_type TEXT NOT NULL DEFAULT 'standard' CHECK (license_type IN ('standard', 'premium', 'enterprise')),
  seat_count INTEGER NOT NULL DEFAULT 10,
  used_seats INTEGER NOT NULL DEFAULT 0,
  billing_period TEXT NOT NULL DEFAULT 'monthly' CHECK (billing_period IN ('monthly', 'annual')),
  started_at timestamptz DEFAULT now(),
  expires_at timestamptz,
  stripe_subscription_id TEXT
);

ALTER TABLE organization_licenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage all licenses"
ON organization_licenses FOR ALL
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Org admins can view own licenses"
ON organization_licenses FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM organization_members
    WHERE organization_id = organization_licenses.organization_id
    AND user_id = auth.uid()
    AND role = 'admin'
  )
);

-- Organization Invite Codes
CREATE TABLE org_invite_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  code TEXT UNIQUE NOT NULL,
  uses_remaining INTEGER,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE org_invite_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage all invite codes"
ON org_invite_codes FOR ALL
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Org admins can manage own invite codes"
ON org_invite_codes FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM organization_members
    WHERE organization_id = org_invite_codes.organization_id
    AND user_id = auth.uid()
    AND role = 'admin'
  )
);

-- Accountability Partners
CREATE TABLE accountability_partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user_b uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'ended')),
  initiated_by uuid NOT NULL,
  visibility_settings jsonb DEFAULT '{"streaks": true, "goals": true, "checkins": false}',
  created_at timestamptz DEFAULT now(),
  connected_at timestamptz,
  CONSTRAINT different_users CHECK (user_a != user_b)
);

ALTER TABLE accountability_partners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own partnerships"
ON accountability_partners FOR SELECT
USING (auth.uid() = user_a OR auth.uid() = user_b);

CREATE POLICY "Users can create partnerships"
ON accountability_partners FOR INSERT
WITH CHECK (auth.uid() = initiated_by AND (auth.uid() = user_a OR auth.uid() = user_b));

CREATE POLICY "Users can update own partnerships"
ON accountability_partners FOR UPDATE
USING (auth.uid() = user_a OR auth.uid() = user_b);

CREATE POLICY "Users can end partnerships"
ON accountability_partners FOR DELETE
USING (auth.uid() = user_a OR auth.uid() = user_b);

-- Encouragement Messages
CREATE TABLE encouragement_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  to_user uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  partnership_id uuid REFERENCES accountability_partners(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  message_type TEXT NOT NULL DEFAULT 'custom' CHECK (message_type IN ('custom', 'streak', 'milestone', 'encouragement')),
  read_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE encouragement_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own messages"
ON encouragement_messages FOR SELECT
USING (auth.uid() = from_user OR auth.uid() = to_user);

CREATE POLICY "Users can send messages to partners"
ON encouragement_messages FOR INSERT
WITH CHECK (
  auth.uid() = from_user AND
  EXISTS (
    SELECT 1 FROM accountability_partners
    WHERE status = 'active'
    AND ((user_a = auth.uid() AND user_b = to_user) OR (user_b = auth.uid() AND user_a = to_user))
  )
);

CREATE POLICY "Recipients can mark messages as read"
ON encouragement_messages FOR UPDATE
USING (auth.uid() = to_user);

-- AI Insights
CREATE TABLE ai_insights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  insight_type TEXT NOT NULL CHECK (insight_type IN ('prediction', 'recommendation', 'pattern', 'cohort', 'alert')),
  insight_data jsonb NOT NULL,
  confidence FLOAT CHECK (confidence >= 0 AND confidence <= 1),
  acted_on BOOLEAN DEFAULT false,
  dismissed BOOLEAN DEFAULT false,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz
);

ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own insights"
ON ai_insights FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own insights"
ON ai_insights FOR UPDATE
USING (auth.uid() = user_id);

-- Shareable Progress Cards
CREATE TABLE progress_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  card_type TEXT NOT NULL CHECK (card_type IN ('streak', 'milestone', 'track_completion', 'achievement', 'custom')),
  card_data jsonb NOT NULL,
  share_token TEXT UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  is_public BOOLEAN DEFAULT false,
  views_count INTEGER DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE progress_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own progress cards"
ON progress_cards FOR ALL
USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view public cards"
ON progress_cards FOR SELECT
USING (is_public = true);

-- Therapist access helper function
CREATE OR REPLACE FUNCTION therapist_can_view_client(therapist_uuid uuid, client_uuid uuid)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM therapist_clients
    WHERE therapist_user_id = therapist_uuid
    AND client_user_id = client_uuid
    AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Therapist policies for viewing client data
CREATE POLICY "Therapists can view connected client check-ins"
ON check_ins FOR SELECT
USING (therapist_can_view_client(auth.uid(), user_id));

CREATE POLICY "Therapists can view connected client track progress"
ON user_track_progress FOR SELECT
USING (therapist_can_view_client(auth.uid(), user_id));

CREATE POLICY "Therapists can view connected client completions"
ON module_completions FOR SELECT
USING (therapist_can_view_client(auth.uid(), user_id));

-- Performance indexes
CREATE INDEX idx_therapist_clients_therapist ON therapist_clients(therapist_user_id);
CREATE INDEX idx_therapist_clients_client ON therapist_clients(client_user_id);
CREATE INDEX idx_therapist_assignments_client ON therapist_assignments(client_id);
CREATE INDEX idx_org_members_org ON organization_members(organization_id);
CREATE INDEX idx_org_members_user ON organization_members(user_id);
CREATE INDEX idx_accountability_user_a ON accountability_partners(user_a);
CREATE INDEX idx_accountability_user_b ON accountability_partners(user_b);
CREATE INDEX idx_encouragement_to_user ON encouragement_messages(to_user);
CREATE INDEX idx_ai_insights_user ON ai_insights(user_id);
CREATE INDEX idx_progress_cards_token ON progress_cards(share_token);