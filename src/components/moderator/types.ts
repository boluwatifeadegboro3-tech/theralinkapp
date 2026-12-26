export interface RiskFlag {
  id: string;
  user_id: string;
  reason: string;
  resolved: boolean;
  created_at: string;
  /** This person has a therapist, who is the only one to close the flag. */
  has_therapist?: boolean;
}

export interface ModerationLog {
  id: string;
  circle_id: string;
  user_id: string;
  incident_type: string;
  notes: string;
  created_at: string;
}

export interface CircleWithMembers {
  id: string;
  title: string;
  topic: string;
  circle_label?: string;
  member_count: number;
  is_observing?: boolean;
}

export interface ProfileWithStrikes {
  id: string;
  nickname: string | null;
  strikes_count: number;
}

export interface ModeratorStats {
  activeFlags: number;
  activeCircles: number;
  recentLogs: number;
  usersWithStrikes: number;
}
