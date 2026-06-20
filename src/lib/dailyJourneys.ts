// Need-based daily focus journeys. Single source of truth shared by the
// `useDailyPlan` hook (client re-derive) and the `generate-daily-plan` edge
// function. Keep shapes identical.

export type JourneyPhase = 'morning' | 'midday' | 'evening';
export type JourneyStepKind =
  | 'skill'
  | 'tool'
  | 'companion'
  | 'journal'
  | 'ritual'
  | 'check-in';

export interface JourneyStep {
  phase: JourneyPhase;
  emoji: string;
  label: string;
  minutes: number;
  why: string;
  route: string;
  kind: JourneyStepKind;
  // Filled in at runtime by the hook / edge function:
  title?: string;
  done_at?: string | null;
}

export type JourneyKey =
  | 'slow_spiral'
  | 'self_criticism'
  | 'reconnection'
  | 'frustration'
  | 'momentum'
  | 'steady_system'
  | 'sitting_with_it'
  | 'maintain';

export interface Journey {
  key: JourneyKey;
  /** Short warm title for the focus, e.g. "Slowing the spiral". */
  title: string;
  /** Plain-English theme lines, picked at random per day. {tag} is replaced if signalTag is set. */
  themeTemplates: string[];
  steps: [JourneyStep, JourneyStep, JourneyStep];
}

export const JOURNEYS: Record<JourneyKey, Journey> = {
  slow_spiral: {
    key: 'slow_spiral',
    title: 'Slowing the spiral',
    themeTemplates: [
      "Today's focus: slowing the spiral — one small thing at a time.",
      'Your last check-in landed heavy. Today is about steadying the next hour, not the whole day.',
    ],
    steps: [
      {
        phase: 'morning',
        emoji: '🆘',
        label: 'Quick emergency check-in',
        minutes: 2,
        why: 'A 2-minute pulse helps us know what your body needs right now.',
        route: '/check-in',
        kind: 'check-in',
      },
      {
        phase: 'midday',
        emoji: '🌿',
        label: 'Ground yourself',
        minutes: 3,
        why: 'Five senses, slow breath — anchor back into the room.',
        route: '/moments/ground',
        kind: 'skill',
      },
      {
        phase: 'evening',
        emoji: '📝',
        label: 'Name the biggest stressor',
        minutes: 4,
        why: 'Putting it in words shrinks it down to a size you can actually hold.',
        route: '/journal/new',
        kind: 'journal',
      },
    ],
  },

  self_criticism: {
    key: 'self_criticism',
    title: 'Softening self-criticism',
    themeTemplates: [
      "Today's focus: softening the inner critic.",
      "You've been hard on yourself lately. Today is about meeting that with a little kindness.",
    ],
    steps: [
      {
        phase: 'morning',
        emoji: '🪞',
        label: 'Capture the thought',
        minutes: 2,
        why: 'Get the harsh thought out of your head and onto the page.',
        route: '/journal/new',
        kind: 'journal',
      },
      {
        phase: 'midday',
        emoji: '⚖️',
        label: 'Evidence for and against',
        minutes: 4,
        why: 'Ask: would I say this to someone I care about? What does the evidence actually show?',
        route: '/journal',
        kind: 'journal',
      },
      {
        phase: 'evening',
        emoji: '🫶',
        label: 'Self-compassion reflection',
        minutes: 3,
        why: 'One sentence of warmth toward yourself before the day closes.',
        route: '/ritual/evening',
        kind: 'ritual',
      },
    ],
  },

  reconnection: {
    key: 'reconnection',
    title: 'Reconnection',
    themeTemplates: [
      "Today's focus: reconnection.",
      "You mentioned feeling lonely recently — today is about closing that gap a little.",
    ],
    steps: [
      {
        phase: 'morning',
        emoji: '🌅',
        label: 'Check in with yourself',
        minutes: 2,
        why: 'Notice what kind of connection you actually need today.',
        route: '/check-in',
        kind: 'check-in',
      },
      {
        phase: 'midday',
        emoji: '💭',
        label: 'Reflect on connection',
        minutes: 4,
        why: 'Who do you miss? Who feels safe? Write whatever comes up.',
        route: '/journal/new',
        kind: 'journal',
      },
      {
        phase: 'evening',
        emoji: '🤝',
        label: 'Plan one small social step',
        minutes: 3,
        why: 'A text, a voice note, a walk past a friend. Something tiny.',
        route: '/journal/new',
        kind: 'journal',
      },
    ],
  },

  frustration: {
    key: 'frustration',
    title: 'Processing frustration',
    themeTemplates: [
      "Today's focus: processing frustration.",
      "You've been carrying anger this week. Today is about moving it through, not bottling it.",
    ],
    steps: [
      {
        phase: 'morning',
        emoji: '🌡️',
        label: 'Emotional check-in',
        minutes: 2,
        why: 'Name what colour the anger is today before it speaks for you.',
        route: '/check-in',
        kind: 'check-in',
      },
      {
        phase: 'midday',
        emoji: '💢',
        label: 'Vent safely',
        minutes: 5,
        why: 'No rules, no edits — write it out so it stops looping in your head.',
        route: '/moments/anger',
        kind: 'skill',
      },
      {
        phase: 'evening',
        emoji: '🌊',
        label: 'Reframe or release',
        minutes: 3,
        why: 'What is this anger protecting? Keep what serves, let go of what doesn’t.',
        route: '/journal/new',
        kind: 'journal',
      },
    ],
  },

  momentum: {
    key: 'momentum',
    title: 'Regaining momentum',
    themeTemplates: [
      "Today's focus: regaining momentum.",
      'You said things feel stuck lately. Today is about one small move, not a sprint.',
    ],
    steps: [
      {
        phase: 'morning',
        emoji: '🧱',
        label: "What's blocking you?",
        minutes: 3,
        why: "Name the wall before you try to walk around it.",
        route: '/journal/new',
        kind: 'journal',
      },
      {
        phase: 'midday',
        emoji: '🎯',
        label: 'Pick one next step',
        minutes: 2,
        why: 'Smaller than feels worth it. That’s the right size.',
        route: '/journal',
        kind: 'journal',
      },
      {
        phase: 'evening',
        emoji: '🎉',
        label: 'Celebrate the movement',
        minutes: 2,
        why: 'Tiny wins count. Mark it before bed.',
        route: '/ritual/evening',
        kind: 'ritual',
      },
    ],
  },

  steady_system: {
    key: 'steady_system',
    title: 'Steadying the system',
    themeTemplates: [
      "You mentioned feeling overwhelmed recently, so today's focus is steadying the system.",
      "Today's focus: steadying your nervous system, slowly.",
    ],
    steps: [
      {
        phase: 'morning',
        emoji: '🌿',
        label: 'Ground yourself',
        minutes: 2,
        why: 'A short 5-4-3-2-1 to start the day in your body, not in your head.',
        route: '/moments/ground',
        kind: 'skill',
      },
      {
        phase: 'midday',
        emoji: '🫁',
        label: 'Slow your breathing',
        minutes: 3,
        why: 'One round of TIPP or paced breath can drop your stress floor.',
        route: '/tools/tipp',
        kind: 'tool',
      },
      {
        phase: 'evening',
        emoji: '🌙',
        label: 'Wind down & reflect',
        minutes: 4,
        why: 'A short ritual signals your body that the day is safe to close.',
        route: '/ritual/evening',
        kind: 'ritual',
      },
    ],
  },

  sitting_with_it: {
    key: 'sitting_with_it',
    title: 'Sitting with it gently',
    themeTemplates: [
      "Today's focus: sitting with it gently — no fixing required.",
      'Your last few check-ins have been heavy. Today we go slow, with room to feel.',
    ],
    steps: [
      {
        phase: 'morning',
        emoji: '🌧️',
        label: 'Check in with yourself',
        minutes: 2,
        why: 'No agenda — just notice where the weight is sitting today.',
        route: '/check-in',
        kind: 'check-in',
      },
      {
        phase: 'midday',
        emoji: '📓',
        label: 'A gentle journal prompt',
        minutes: 4,
        why: 'Write to whoever or whatever you’re grieving. It doesn’t have to make sense.',
        route: '/moments/grief',
        kind: 'skill',
      },
      {
        phase: 'evening',
        emoji: '🕯️',
        label: 'A quiet wind-down',
        minutes: 3,
        why: 'A soft close to a heavy day. Nothing more required than this.',
        route: '/ritual/evening',
        kind: 'ritual',
      },
    ],
  },

  maintain: {
    key: 'maintain',
    title: 'Maintaining steadiness',
    themeTemplates: [
      "A quiet, steady day — today's about keeping the thread going.",
      "You've been on a steady run. Today's focus is maintaining that.",
    ],
    steps: [
      {
        phase: 'morning',
        emoji: '☀️',
        label: 'Quick check-in',
        minutes: 2,
        why: 'A 30-second pulse keeps your awareness sharp.',
        route: '/check-in',
        kind: 'check-in',
      },
      {
        phase: 'midday',
        emoji: '🌻',
        label: 'A gratitude or a win',
        minutes: 3,
        why: 'One thing that went okay today. Small counts.',
        route: '/journal/new',
        kind: 'journal',
      },
      {
        phase: 'evening',
        emoji: '🌙',
        label: 'Evening reflection',
        minutes: 3,
        why: 'A short wind-down to close the loop on the day.',
        route: '/ritual/evening',
        kind: 'ritual',
      },
    ],
  },
};

// ─── Signal taxonomy ────────────────────────────────────────────────────────

const SELF_CRITICISM_TAGS = [
  'self-critical', 'self_critical', 'self critical', 'worthless',
  'ashamed', 'shame', 'guilty', 'guilt', 'not enough', 'failure',
];
const LONELY_TAGS = ['lonely', 'isolated', 'disconnected', 'alone', 'unseen'];
const ANGRY_TAGS = ['angry', 'anger', 'frustrated', 'frustration', 'resentful', 'resentment', 'irritated', 'rage'];
const STUCK_TAGS = ['stuck', 'unmotivated', 'blocked', 'flat', 'numb', 'procrastinating'];
const OVERWHELM_TAGS = ['anxious', 'anxiety', 'overwhelm', 'overwhelmed', 'racing', 'panicked', 'panic', 'stressed', 'stress'];
const HEAVY_TAGS = ['sad', 'sadness', 'grief', 'grieving', 'heavy', 'hopeless', 'down', 'low', 'depressed'];

export interface JourneySignals {
  /** Most recent mood (1-10) within last 24h. */
  mood?: number | null;
  /** Most recent stress (1-10) within last 24h. */
  stress?: number | null;
  /** Lowercased feeling tags from the last 7 days. */
  recentTags?: string[];
  /** True if there's an unresolved spiral session in the last 24h. */
  recentSpiral?: boolean;
  /** Focus area slugs the user picked. */
  focusAreas?: string[];
}

export interface JourneySelection {
  key: JourneyKey;
  /** The dominant signal label (e.g. "overwhelmed"), if any. Used for the theme line. */
  signalTag: string | null;
}

function hasAny(haystack: string[], needles: string[]): string | null {
  for (const tag of haystack) {
    if (needles.includes(tag)) return tag;
  }
  return null;
}

/**
 * Deterministically pick a journey from the user's signals.
 * Priority order matches plan: crisis > self-criticism > lonely > angry
 * > stuck > overwhelm > heavy > maintain.
 */
export function pickJourney(signals: JourneySignals): JourneySelection {
  const mood = typeof signals.mood === 'number' ? signals.mood : null;
  const stress = typeof signals.stress === 'number' ? signals.stress : null;
  const tags = (signals.recentTags || []).map((t) => String(t).toLowerCase().trim()).filter(Boolean);
  const focus = (signals.focusAreas || []).map((t) => String(t).toLowerCase().trim());

  // 1. Crisis-shaped signal
  if ((mood !== null && mood <= 3) || (stress !== null && stress >= 8) || signals.recentSpiral) {
    return { key: 'slow_spiral', signalTag: 'overwhelmed' };
  }

  // 2. Self-criticism
  const selfCrit = hasAny(tags, SELF_CRITICISM_TAGS);
  if (selfCrit) return { key: 'self_criticism', signalTag: selfCrit };

  // 3. Lonely
  const lonely = hasAny(tags, LONELY_TAGS);
  if (lonely) return { key: 'reconnection', signalTag: lonely };

  // 4. Angry
  const angry = hasAny(tags, ANGRY_TAGS);
  if (angry) return { key: 'frustration', signalTag: angry };

  // 5. Stuck / motivation focus area
  const stuck = hasAny(tags, STUCK_TAGS) || (focus.includes('motivation') ? 'stuck' : null);
  if (stuck) return { key: 'momentum', signalTag: stuck };

  // 6. Overwhelm / anxiety
  const overwhelm = hasAny(tags, OVERWHELM_TAGS);
  if (overwhelm) return { key: 'steady_system', signalTag: overwhelm };

  // 7. Heavy / grief
  const heavy = hasAny(tags, HEAVY_TAGS);
  if (heavy) return { key: 'sitting_with_it', signalTag: heavy };

  // 8. Default
  return { key: 'maintain', signalTag: null };
}

export function buildThemeLine(selection: JourneySelection, dateSeed: string): string {
  const journey = JOURNEYS[selection.key];
  const templates = journey.themeTemplates;
  // Stable but rotates day-to-day
  let h = 0;
  for (const ch of dateSeed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return templates[h % templates.length];
}

export function buildJourneySteps(key: JourneyKey): JourneyStep[] {
  return JOURNEYS[key].steps.map((s) => ({
    ...s,
    title: s.label,
    done_at: null,
  }));
}
