// Questionnaire configuration — edit question text and options here
// without touching component logic. In future, these can be loaded from the DB.

// ─── GOAL SELECTOR ("What brings you here?" post-signup) ─────────────────────
// Edit id, label and icon freely. Used by GoalSelector.tsx.
export interface GoalOption {
  id: string;
  label: string;
  icon: string;
}

export const GOAL_OPTIONS: GoalOption[] = [
  { id: 'anxiety',          label: 'Anxiety & Worry',           icon: '😰' },
  { id: 'stress',           label: 'Stress & Burnout',          icon: '🔥' },
  { id: 'depression',       label: 'Low Mood & Depression',     icon: '😔' },
  { id: 'overthinking',     label: 'Overthinking & Rumination', icon: '🧠' },
  { id: 'relationships',    label: 'Relationship Challenges',   icon: '💔' },
  { id: 'self_worth',       label: 'Self-Worth & Confidence',   icon: '💪' },
  { id: 'focus',            label: 'Focus & Productivity',      icon: '🎯' },
  { id: 'life_transitions', label: 'Life Transitions',          icon: '🦋' },
  { id: 'trauma',           label: 'Trauma & Past Events',      icon: '🛡️' },
  { id: 'grief',            label: 'Grief & Loss',              icon: '🕊️' },
  { id: 'sleep',            label: 'Sleep Difficulties',        icon: '🌙' },
  { id: 'anger',            label: 'Anger & Irritability',      icon: '🌋' },
  { id: 'body_image',       label: 'Body Image & Eating',       icon: '🍃' },
  { id: 'identity',         label: 'Identity & Belonging',      icon: '🪞' },
  { id: 'parenting',        label: 'Parenting & Caregiving',    icon: '🫶' },
  { id: 'addiction',        label: 'Addiction & Habits',        icon: '🌱' },
];
// ─────────────────────────────────────────────────────────────────────────────

export interface QuestionOption {
  value: string;
  label: string;
  /** If true, selecting this option triggers the crisis warning banner */
  isCrisisSignal?: boolean;
}

export interface Question {
  id: string;
  question: string;
  multiSelect?: boolean;
  isOpenText?: boolean;
  placeholder?: string;
  options?: QuestionOption[];
}

// ─── CUSTOMISE "What best describes you?" below ──────────────────────────────
export const INTENT_QUESTION_TEXT = 'What best describes you?';

export const INTENT_OPTIONS: QuestionOption[] = [
  { value: 'therapist',       label: '\'I\'m a therapist or clinician' },
  { value: 'counsellor',      label: '\'I\'m a counsellor or psychologist' },
  { value: 'coach',           label: '\'I\'m a coach or wellness professional' },
  { value: 'client',          label: '\'I\'m a client seeking support' },
  { value: 'organisation',    label: 'I represent a clinic or organisation' },
  { value: 'exploring',       label: 'Just exploring Theralink' },
];

/**
 * Intent values that should route to the therapist/professional application
 * flow rather than the standard client signup.
 */
export const THERAPIST_INTENTS = ['therapist', 'counsellor', 'coach', 'organisation'];
// ─────────────────────────────────────────────────────────────────────────────

// ─── SHARED QUESTION 1 (intent) ───────────────────────────────────────────────
const INTENT_QUESTION: Question = {
  id: 'intent',
  question: INTENT_QUESTION_TEXT,
  multiSelect: false,
  options: INTENT_OPTIONS,
};

// ─── SHARED QUESTION 4 (open context) ────────────────────────────────────────
const CONTEXT_QUESTION: Question = {
  id: 'context',
  question: '\'Anything you\'d like us to know before you start?',
  isOpenText: true,
  placeholder: 'Optional. share anything that would help us personalise your experience.',
};

// ─── THERAPIST QUESTION SET ───────────────────────────────────────────────────
export const THERAPIST_QUESTIONS: Question[] = [
  INTENT_QUESTION,
  {
    id: 'goals',
    question: 'What describes your practice today?',
    multiSelect: true,
    options: [
      { value: 'private_practice',  label: 'Independent / private practice' },
      { value: 'clinic_group',      label: 'Part of a clinic or group practice' },
      { value: 'early_career',      label: 'Early career. building my caseload' },
      { value: 'established',       label: 'Established. looking to grow or modernise' },
      { value: 'group_programs',    label: 'Running group or workshop programs' },
      { value: 'exploring_tools',   label: 'Exploring tools for my clients' },
    ],
  },
  {
    id: 'preference',
    question: 'What would Theralink ideally do for your practice?',
    multiSelect: false,
    options: [
      { value: 'session_prep',      label: 'Save me time on session prep & notes' },
      { value: 'between_sessions',  label: 'Give clients structured support between sessions' },
      { value: 'clinical_tracking', label: 'Help me track client progress with clinical data' },
      { value: 'marketplace',       label: 'Bring me new client referrals via the marketplace' },
      { value: 'group_programs',    label: 'Help me run group/circle programs' },
      { value: 'exploring',         label: "Just exploring. I'm not sure yet" },
    ],
  },
  {
    ...CONTEXT_QUESTION,
    question: 'Anything about your practice we should know?',
    placeholder: "Optional. your modality, client focus, or what you're hoping to improve.",
  },
];

// ─── CLIENT QUESTION SET ──────────────────────────────────────────────────────
export const CLIENT_QUESTIONS: Question[] = [
  INTENT_QUESTION,
  {
    id: 'goals',
    question: 'What brings you to Theralink?',
    multiSelect: true,
    options: [
      { value: 'anxiety',         label: 'Anxiety & worry' },
      { value: 'stress',          label: 'Stress & burnout' },
      { value: 'depression',      label: 'Low mood or depression' },
      { value: 'relationships',   label: 'Relationship challenges' },
      { value: 'self_worth',      label: 'Self-worth & confidence' },
      { value: 'trauma',          label: 'Trauma & past events' },
      { value: 'life_change',     label: 'Life transitions & change' },
      { value: 'general',         label: 'General mental wellness' },
    ],
  },
  {
    id: 'preference',
    question: 'What kind of support are you looking for?',
    multiSelect: false,
    options: [
      { value: 'therapist',        label: 'Working with a therapist or counsellor' },
      { value: 'self_guided',      label: 'Self-guided tools & exercises' },
      { value: 'peer_support',     label: 'Peer support & group circles' },
      { value: 'ai_companion',     label: 'AI-powered check ins & chat support' },
      { value: 'not_sure',         label: '\'Not sure yet. I\'m exploring' },
    ],
  },
  CONTEXT_QUESTION,
];

// ─── LEGACY / DEFAULT (kept for backwards compatibility) ─────────────────────
export const QUESTIONNAIRE_QUESTIONS: Question[] = CLIENT_QUESTIONS;

/** Crisis keywords — kept as empty array for therapist-first flow (no longer applied) */
export const SIGNUP_CRISIS_KEYWORDS: string[] = [];
