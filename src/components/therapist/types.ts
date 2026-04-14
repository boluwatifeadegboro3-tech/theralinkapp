// Shared types for Therapist Portal components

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
  moodTrend?: 'up' | 'down' | 'stable';
  hasRiskFlag?: boolean;
  assignmentCount?: number;
  pendingAssignments?: number;
  therapistClientId?: string;
  unreadMessages?: number;
  checkInCount14Days?: number;
  engagementLevel?: 'high' | 'medium' | 'low';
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
