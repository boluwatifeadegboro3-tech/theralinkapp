export interface Track {
  id: string;
  name: string;
  description: string;
  icon: string;
  track_outcome_statement?: string;
}

export interface Module {
  id: string;
  track_id: string;
  title: string;
  content_text: string;
  exercise_text: string;
  order_index: number;
  status: string;
  minimum_viable_action?: string;
  low_energy_option?: string;
  time_anchor?: string;
  supports_silent_mode?: boolean;
}

export interface Completion {
  module_id: string;
}

export interface TrackProgress {
  id: string;
  track_id: string;
  is_active: boolean;
  low_capacity_count: number;
  skip_count: number;
  negative_feedback_count: number;
  pacing_mode: 'normal' | 'slow' | 'stabilize';
}

export interface HelpfulAction {
  action_text: string;
}

export type ViewState = 
  | 'tracks-list'
  | 'track-detail'
  | 'module-view'
  | 'silent-timer'
  | 'module-feedback'
  | 'track-completion'
  | 'weekly-integration';
