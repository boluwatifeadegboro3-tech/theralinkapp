// --- Design tokens (cream/forest/sage) -----------------------------------
export const CREAM = 'hsl(var(--cream))';
export const CREAM_DEEP = 'hsl(var(--cream-deep))';
// Border color for inactive options on a card surface. --cream-deep and
// --card happen to be the same value in dark mode, making CREAM_DEEP-bordered
// elements invisible against a WHITE (--card) background; --card-border is
// deliberately kept distinct from --card in both themes, so use it instead
// for anything that needs to stay visible as a border/fill on a card.
export const CARD_BORDER = 'hsl(var(--card-border))';
export const FOREST = 'hsl(152 45% 38%)';
export const FOREST_DEEP = 'hsl(var(--forest))';
export const SAGE = 'hsl(var(--sage-soft))';
export const SAGE_PALE = 'hsl(var(--sage-pale))';
export const INK = 'hsl(var(--ink))';
export const INK_SOFT = 'hsl(var(--ink-soft))';
export const WHITE = 'hsl(var(--card))';

// --- Mood words ----------------------------------------------------------
export const MOOD_WORDS = [
  'settled', 'heavy', 'anxious', 'flat', 'okay',
  'tired', 'lighter', 'raw', 'restless', 'grateful',
];

// Words that signal distress vs. steadiness. Used to decide whether the
// body-location and sentence-stem steps are worth asking.
//
// Split into two tiers on purpose: "tired" and "stressed" are among the
// most commonly picked everyday mood words (BASE_WORDS below puts them
// front and centre), and picking one on an otherwise fine day must not by
// itself explode a 6-step check-in into 10+ steps. Only words that read as
// acutely heightened trigger the fuller flow alone; the common, milder
// words only do so in combination (see distressSignal below) — someone
// stacking several of them together is a genuine signal worth a deeper
// check, a single common pick is not.
export const ACUTE_DISTRESS_WORDS = [
  'anxious', 'overwhelmed', 'restless', 'raw', 'tense', 'numb', 'panicky',
];
export const MILD_NEGATIVE_WORDS = [
  'heavy', 'low', 'angry', 'flat', 'tired', 'stressed', 'sad', 'exhausted',
];
export const STEADY_WORDS = [
  'grateful', 'settled', 'okay', 'lighter', 'happy', 'content', 'calm', 'steady', 'hopeful',
];

export const BASE_WORDS = ['okay', 'settled', 'tired', 'heavy', 'lighter'];
export const WORD_SETS: Record<string, string[]> = {
  anxious: ['anxious', 'restless', 'tense', 'on edge', 'wired'],
  low: ['heavy', 'low', 'flat', 'numb', 'raw'],
  angry: ['angry', 'frustrated', 'irritable', 'raw'],
  tired: ['tired', 'exhausted', 'flat', 'drained'],
  positive: ['lighter', 'grateful', 'settled', 'content', 'hopeful'],
  mixed: ['mixed', 'unsure', 'restless', 'okay'],
};

// --- Display-layer translation helpers ------------------------------------
// The arrays above (MOOD_WORDS, WORD_SETS, and every option list further
// down) are the canonical values: they're what's stored in the database and
// what internal logic compares against (e.g. HELP_OPTION_TO_NEED_SLUG,
// distressSignal, coping/tag labels read back on the History detail page).
// Changing them would ripple into stored data and cross-file comparisons, so
// they stay in English. These helpers translate only what's *displayed*,
// the same pattern used for the CHIPS labels in YourPathTodayCard.tsx.
export const MOOD_WORD_KEYS: Record<string, string> = {
  settled: 'settled', heavy: 'heavy', anxious: 'anxious', flat: 'flat', okay: 'okay',
  tired: 'tired', lighter: 'lighter', raw: 'raw', restless: 'restless', grateful: 'grateful',
  tense: 'tense', 'on edge': 'onEdge', wired: 'wired', low: 'low', numb: 'numb',
  angry: 'angry', frustrated: 'frustrated', irritable: 'irritable', exhausted: 'exhausted',
  drained: 'drained', content: 'content', hopeful: 'hopeful', mixed: 'mixed', unsure: 'unsure',
};

export const OPTION_LABEL_KEYS: Record<string, string> = {
  'Something that happened': 'somethingHappened',
  "Something I'm worried about": 'somethingWorried',
  'Work or study': 'workOrStudy',
  'Relationships': 'relationships',
  'My thoughts': 'myThoughts',
  "I'm not sure": 'notSureContext',
  'Rest or sleep': 'restOrSleep',
  'People around me': 'peopleAroundMe',
  'Something I did': 'somethingIDid',
  'Movement or being outside': 'movementOutside',
  'Work went well': 'workWentWell',
  'Just today': 'justToday',
  'A few days': 'aFewDays',
  'A couple of weeks': 'coupleWeeks',
  'Longer than that': 'longerThanThat',
  'Not manageable': 'notManageable',
  'Hard to manage': 'hardToManage',
  'Manageable': 'manageable',
  'Fine right now': 'fineRightNow',
  'Something to calm me down': 'calmMeDown',
  'Help thinking it through': 'thinkThrough',
  'A small step I can do': 'smallStep',
  'To feel less alone': 'feelLessAlone',
  'Rest, nothing demanding': 'restNothing',
  "I don't know yet": 'dontKnowYet',
  'Everyday tasks': 'everydayTasks',
  'Looking after yourself': 'lookingAfterYourself',
  'Being around people': 'beingAroundPeople',
  'Things you enjoy': 'thingsYouEnjoy',
  'Pushed through it': 'pushedThrough',
  'Took a step back': 'tookStepBack',
  'Talked to someone': 'talkedToSomeone',
  'Moved my body / went outside': 'movedBody',
  'Tried to relax or rest': 'triedRelax',
  'Avoided it for now': 'avoidedForNow',
  'Used alcohol or something else to cope': 'usedSubstance',
  'Not sure yet': 'notSureYet',
  'None of these feel right': 'noneOfTheseRight',
  'Helpful': 'helpful',
  'A little helpful': 'aLittleHelpful',
  'No different': 'noDifferent',
  'Difficult': 'difficult',
  'Not sure': 'notSureFeeling',
};

// --- Body zones ----------------------------------------------------------
// Neutral, non-causal phrasing — physical sensations are described, never
// interpreted as having a psychological cause.
export const BODY_ZONES = [
  { id: 'head', label: 'Head', prompt: 'Anything to notice about your head today — tension, a headache, fog?' },
  { id: 'throat_chest', label: 'Throat / chest', prompt: 'What are you noticing in your throat or chest?' },
  { id: 'stomach', label: 'Stomach', prompt: "What's it like in your stomach right now?" },
  { id: 'shoulders', label: 'Shoulders / upper back', prompt: 'How are your shoulders and upper back feeling?' },
  { id: 'hands', label: 'Hands', prompt: 'Anything to notice in your hands — tension, restlessness, stillness?' },
  { id: 'legs', label: 'Legs / feet', prompt: 'How do your legs and feet feel right now?' },
];

export type CheckInAnalysis = {
  moodWords: string[];
  bodyZones: string[];
  moodInt: number | null;
  stressInt: number | null;
  themes: string[];
  tone: 'anxious' | 'low' | 'angry' | 'tired' | 'positive' | 'mixed';
};

// Matches checkin-adaptive-followup's FollowUp output shape.
export type AdaptiveFollowUp = {
  text: string;
  question_key: string;
  kind: 'scale' | 'buttons' | 'chips';
  options?: { label: string; value?: string }[];
  scale?: { min: number; max: number; low: string; high: string };
};

// --- Time band -----------------------------------------------------------
export type TimeBand = 'morning' | 'afternoon' | 'evening' | 'late_night';

// =========================================================================
// Main page step content
// =========================================================================
// 0 opening · 1 feeling words · 5 vitals (wellbeing/energy/stress/sleep)
// 6 what's taking up space · 7 duration + manageability · 8 what would help
// 2 body · 3 sentence stem · 4 result ("Here's what we noticed")
export type StepIdx = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export const CONTEXT_OPTIONS_HARD = [
  'Something that happened',
  "Something I'm worried about",
  'Work or study',
  'Relationships',
  'My thoughts',
  "I'm not sure",
];
export const CONTEXT_OPTIONS_GOOD = [
  'Rest or sleep',
  'People around me',
  'Something I did',
  'Movement or being outside',
  'Work went well',
  "I'm not sure",
];

export const DURATION_OPTIONS = ['Just today', 'A few days', 'A couple of weeks', 'Longer than that'];
export const MANAGEABILITY_OPTIONS = ['Not manageable', 'Hard to manage', 'Manageable', 'Fine right now'];
export const HELP_OPTIONS = [
  'Something to calm me down',
  'Help thinking it through',
  'A small step I can do',
  'To feel less alone',
  'Rest, nothing demanding',
  "I don't know yet",
];
export const HELP_OPTION_TO_NEED_SLUG: Record<string, string> = {
  'Something to calm me down': 'calm_down',
  'Help thinking it through': 'think_it_through',
  'A small step I can do': 'small_step',
  'To feel less alone': 'talk_to_someone',
  'Rest, nothing demanding': 'rest',
  "I don't know yet": 'not_sure',
};
export const NONE_FEELING = 'None of these feel right';
export const FEEL_NOW_OPTIONS = ['Helpful', 'A little helpful', 'No different', 'Difficult', 'Not sure'];

// Category 6 (functioning impact) — "how is this affecting your life," not
// just "how do you feel." Only 2-3 of these are ever asked in one session
// (see pickFunctioningAreas below), never all of them.
export const FUNCTIONING_AREAS: { id: string; label: string }[] = [
  { id: 'work', label: 'Work or study' },
  { id: 'household', label: 'Everyday tasks' },
  { id: 'self_care', label: 'Looking after yourself' },
  { id: 'relationships', label: 'Relationships' },
  { id: 'social_activity', label: 'Being around people' },
  { id: 'hobbies', label: 'Things you enjoy' },
];

// Category 10 (behaviour & coping) — understanding what the person is
// already doing about it, not surveillance. Substance use is one plain
// option among others, handled the same non-judgmental, non-branching way
// PHQ-9's self-harm item is: shown without comment, never risk-flagged by
// mention alone.
export const COPING_OPTIONS = [
  'Pushed through it',
  'Took a step back',
  'Talked to someone',
  'Moved my body / went outside',
  'Tried to relax or rest',
  'Avoided it for now',
  'Used alcohol or something else to cope',
  'Not sure yet',
];
