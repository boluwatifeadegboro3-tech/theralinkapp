// Shared types for Therapist Portal components

export interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  sleep_quality_int?: number | null;
  energy_level_int?: number | null;
  feeling_tags?: string[] | null;
  reflection_text?: string | null;
  created_at: string;
}

export interface Client {
  id: string;
  client_user_id: string;
  external_client_id?: string | null;
  is_external?: boolean;
  status: string;
  connected_at: string | null;
  invited_at: string;
  profile: {
    nickname: string | null;
  };
  lastCheckIn?: {
    mood_int: number;
    stress_int: number;
    created_at: string;
  } | null;
  hasRiskFlag?: boolean;
  assignmentCount?: number;
  pendingAssignments?: number;
  therapistClientId?: string;
  unreadMessages?: number;
  checkInCount14Days?: number;
  engagementLevel?: 'high' | 'medium' | 'low';
  isLockedByBilling?: boolean;
  /** When their first unanswered message was sent (see src/lib/needsYou.ts). */
  waitingSince?: string | null;
  practiceOverdueSince?: string | null;
  /** Next booked session; null when none, undefined when it could not be read. */
  nextSessionAt?: string | null;
  is_demo?: boolean;
}

export interface Assignment {
  id: string;
  client_id: string;
  assignment_type: string;
  title: string;
  instructions: string | null;
  due_date: string | null;
  status: string;
  created_at: string;
  client_notes?: string | null;
  completed_at?: string | null;
  suggestion_target?: string | null;
  suggestion_type?: string | null;
  assignment_id?: string | null;
  resource_url?: string | null;
  client?: {
    nickname: string | null;
  };
}

export interface Track {
  id: string;
  name: string;
  description: string | null;
}

export interface Module {
  id: string;
  track_id: string;
  title: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
}
