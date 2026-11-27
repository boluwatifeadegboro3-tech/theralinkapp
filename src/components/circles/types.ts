export interface AgendaTemplate {
  id: string;
  agenda_title: string;
  objective: string;
  agenda_steps: unknown[];
  moderator_prompts: unknown[];
  guided_exercise: string | null;
  red_flags_to_watch: unknown[];
  phase: string;
  topic_category: string;
}

export interface Circle {
  id: string;
  title: string;
  topic: string;
  description: string;
  timezone: string;
  schedule_text: string;
  max_size: number;
  agenda_template_id: string | null;
  circle_label: string;
  day_of_week: number | null;
  start_time: string | null;
}

export interface CircleMember {
  id: string;
  circle_id: string;
  user_id: string;
  status: string;
}

export interface WaitlistInvite {
  id: string;
  circle_id: string;
  user_id: string;
  invited_at: string;
  expires_at: string;
  status: string;
}

export interface GroupedCircles {
  topic: string;
  topicLabel: string;
  agenda: AgendaTemplate | null;
  circles: Circle[];
}

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const TOPIC_LABELS: Record<string, string> = {
  anxiety: 'Anxiety',
  burnout: 'Burnout Recovery',
  emotional_regulation: 'Emotional Regulation',
  conflict: 'Conflict & Communication',
  focus: 'Focus & Clarity',
  life_transitions: 'Life Transitions',
  depression: 'Low Mood Support',
  overthinking: 'Overthinking & Rumination',
  self_worth: 'Self-Worth & Confidence',
  loneliness: 'Loneliness & Connection',
  relationships: 'Relationship Support',
  grief: 'Grief & Loss',
  sleep: 'Sleep & Rest',
  carers: 'Parents & Carers',
  work_pressure: 'Work & Study Pressure',
  body_image: 'Body Image & Eating',
};

export const COMMUNITY_RULES = [
  'No self-harm instructions or graphic descriptions.',
  'No diagnosis or medical advice.',
  'Be respectful: no harassment, threats, hate, or coercion.',
  'No solicitation, spam, or off-platform recruiting.',
  'Follow session agendas and time limits.',
  'Respect privacy. do not share personal details.'
];
