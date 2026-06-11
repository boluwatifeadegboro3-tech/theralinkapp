export interface Profile {
  id: string;
  email: string;
  nickname: string | null;
  strikes_count: number;
  created_at: string;
  is_banned?: boolean | null;
  suspended_until?: string | null;
  moderation_reason?: string | null;
}


export interface UserRole {
  user_id: string;
  role: string;
}

export interface RiskFlag {
  id: string;
  user_id: string;
  reason: string;
  resolved: boolean;
  created_at: string;
}

export interface AgendaTemplate {
  id: string;
  agenda_title: string;
  objective: string;
  phase: string;
  topic_category: string;
}

export interface Circle {
  id: string;
  title: string;
  topic: string;
  agenda_template_id: string | null;
  moderator_user_id: string | null;
}

export interface Track {
  id: string;
  name: string;
  description: string | null;
}

export interface TrackAssignment {
  id: string;
  track_id: string;
  moderator_user_id: string;
}

export interface AdminStats {
  totalUsers: number;
  activeCheckIns: number;
  activeCircleMembers: number;
  unresolvedFlags: number;
}

export type RoleFilter = 'all' | 'user' | 'moderator' | 'therapist' | 'enterprise_admin' | 'partner' | 'admin';

export interface RoleCounts {
  all: number;
  user: number;
  moderator: number;
  therapist: number;
  enterprise_admin: number;
  partner: number;
  admin: number;
}

export const ROLE_BADGE_STYLES: Record<string, string> = {
  admin: 'bg-primary text-primary-foreground',
  moderator: 'bg-secondary text-secondary-foreground',
  therapist: 'bg-cyan-600 text-white',
  enterprise_admin: 'bg-indigo-600 text-white',
  partner: 'bg-purple-600 text-white',
};

export const PHASE_LABELS: Record<string, string> = {
  phase_1: 'Phase 1',
  phase_2: 'Phase 2',
  phase_3: 'Phase 3',
};
