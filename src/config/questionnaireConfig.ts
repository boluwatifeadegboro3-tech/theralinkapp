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
  { value: 'therapist',       label: 'I\'m a therapist or clinician' },
  { value: 'counsellor',      label: 'I\'m a counsellor or psychologist' },
  { value: 'coach',           label: 'I\'m a coach or wellness professional' },
  { value: 'client',          label: 'I\'m a client seeking support' },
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
  question: 'Anything you\'d like us to know before you start?',
  isOpenText: true,
  placeholder: 'Optional — share anything that would help us personalise your experience.',
};

// ─── THERAPIST QUESTION SET ───────────────────────────────────────────────────
export const THERAPIST_QUESTIONS: Question[] = [
  INTENT_QUESTION,
  {
    id: 'goals',
    question: 'What are you hoping Theralink helps with?',
    multiSelect: true,
    options: [
      { value: 'client_engagement',  label: 'Improving client engagement & outcomes' },
      { value: 'session_prep',       label: 'Faster session preparation & notes' },
      { value: 'emotional_support',  label: 'Providing emotional regulation tools for clients' },
      { value: 'between_sessions',   label: 'Supporting clients between sessions' },
      { value: 'group_work',         label: 'Running group therapy or circles' },
      { value: 'marketplace',        label: 'Reaching new clients through the marketplace' },
    ],
  },
  {
    id: 'preference',
    question: 'How do you primarily work?',
    multiSelect: false,
    options: [
      { value: 'solo',          label: 'Solo private practice' },
      { value: 'clinic',        label: 'Clinic or group practice' },
      { value: 'organisation',  label: 'Organisation or employee wellness' },
      { value: 'remote',        label: 'Fully remote / telehealth' },
    ],
  },
  { ...CONTEXT_QUESTION, placeholder: 'Optional — tell us about your practice, client base, or goals.' },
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
      { value: 'ai_companion',     label: 'AI-powered check-ins & chat support' },
      { value: 'not_sure',         label: 'Not sure yet — I\'m exploring' },
    ],
  },
  CONTEXT_QUESTION,
];

// ─── LEGACY / DEFAULT (kept for backwards compatibility) ─────────────────────
export const QUESTIONNAIRE_QUESTIONS: Question[] = CLIENT_QUESTIONS;

/** Crisis keywords — kept as empty array for therapist-first flow (no longer applied) */
export const SIGNUP_CRISIS_KEYWORDS: string[] = [];
