// Questionnaire configuration — edit question text and options here
// without touching component logic. In future, these can be loaded from the DB.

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

// ─── CUSTOMISE "What brought you here?" below ────────────────────────────────
// Add, remove or reorder options freely.
// Set isCrisisSignal: true on any option that should trigger the safety banner.
export const INTENT_QUESTION_TEXT = 'What brought you here today?';

export const INTENT_OPTIONS: QuestionOption[] = [
  { value: 'anxious',       label: 'Feeling anxious or tense' },
  { value: 'overthinking',  label: 'Overthinking / mental loops' },
  { value: 'low_mood',      label: 'Feeling low or emotionally heavy' },
  { value: 'burnout',       label: 'Burnout or exhaustion' },
  { value: 'relationships', label: 'Relationship stress' },
  { value: 'work_stress',   label: 'Work or academic pressure' },
  { value: 'grief',         label: 'Grief or loss' },
  { value: 'identity',      label: 'Identity or self-worth struggles' },
  { value: 'control',       label: 'Feeling out of control', isCrisisSignal: true },
  { value: 'not_sure',      label: "Not sure — I just need support" },
];
// ─────────────────────────────────────────────────────────────────────────────

export const QUESTIONNAIRE_QUESTIONS: Question[] = [
  {
    id: 'intent',
    question: INTENT_QUESTION_TEXT,
    multiSelect: true,
    options: INTENT_OPTIONS,
  },
  {
    id: 'goals',
    question: 'What are you hoping Theralink helps you with?',
    multiSelect: true,
    options: [
      { value: 'calmer',     label: 'Feeling calmer' },
      { value: 'clarity',    label: 'Thinking more clearly' },
      { value: 'emotions',   label: 'Regulating emotions' },
      { value: 'stable',     label: 'Feeling more stable' },
      { value: 'understand', label: 'Understanding myself better' },
      { value: 'daily',      label: 'Getting through the day more easily' },
    ],
  },
  {
    id: 'preference',
    question: 'How do you usually prefer support?',
    multiSelect: false,
    options: [
      { value: 'quick',      label: 'Short guidance I can use quickly' },
      { value: 'gentle',     label: 'Gentle explanations that help me understand' },
      { value: 'practical',  label: 'Practical exercises' },
      { value: 'mix',        label: 'A mix of everything' },
    ],
  },
  {
    id: 'context',
    question: 'Anything else you want to share?',
    isOpenText: true,
    placeholder: 'Optional — keep it brief or skip this.',
  },
];

/** Crisis keywords detected in free-text fields during signup */
export const SIGNUP_CRISIS_KEYWORDS = [
  'suicid', 'kill myself', 'end my life', 'self-harm', 'self harm',
  'hurt myself', 'cutting', 'overdose', 'not want to live', "don't want to live",
  'want to die', 'harm myself', 'no reason to live',
];
