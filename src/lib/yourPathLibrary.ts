/**
 * Today's Focus generator — combines what the user is carrying with how they
 * feel today to produce a personalised 3-step plan (morning / midday / evening).
 *
 * Design intent (per product brief):
 *  - 40% predictable scaffold: morning / midday / evening always present.
 *  - 60% adaptive: theme, titles, subtitles, and deep-links shift based on
 *    carrying + today's mood bucket.
 */

export type MoodBucket = 'low' | 'overwhelmed' | 'angry' | 'flat' | 'steady';
export type CarryingKey =
  | 'anxiety'
  | 'stress'
  | 'burnout'
  | 'relationship'
  | 'grief'
  | 'work'
  | 'family'
  | 'loneliness'
  | 'sleep'
  | 'parenting'
  | 'change'
  | 'self_worth';

export interface PathStep {
  time: 'Morning' | 'Midday' | 'Evening';
  title: string;
  sub: string;
  to: string;
}

export interface TodaysPath {
  theme: string;
  carryingLabel: string;
  moodBucket: MoodBucket;
  steps: PathStep[];
}

interface BuildArgs {
  carrying: string[];
  customCarrying?: string;
  mood?: number | null;
  stress?: number | null;
  tags?: string[];
}

/* -------------------------- Mood bucket -------------------------- */

const ANGRY_TAGS = new Set(['angry', 'frustrated', 'irritated', 'resentful', 'rage']);
const OVERWHELMED_TAGS = new Set(['overwhelmed', 'panicked', 'anxious', 'racing', 'spiraling']);
const LOW_TAGS = new Set(['sad', 'low', 'hopeless', 'tearful', 'numb', 'tired', 'exhausted']);

export function moodBucketFrom(mood: number | null | undefined, stress: number | null | undefined, tags: string[] = []): MoodBucket {
  const t = tags.map((x) => x.toLowerCase());
  if (t.some((x) => ANGRY_TAGS.has(x))) return 'angry';
  if ((stress ?? 0) >= 7 || t.some((x) => OVERWHELMED_TAGS.has(x))) return 'overwhelmed';
  if ((mood ?? 6) <= 4 || t.some((x) => LOW_TAGS.has(x))) return 'low';
  if ((mood ?? 6) <= 5) return 'flat';
  return 'steady';
}

/* -------------------------- Carrying mapping -------------------------- */

const CARRYING_LABELS: Record<CarryingKey, string> = {
  anxiety: 'anxiety',
  stress: 'stress',
  burnout: 'burnout',
  relationship: 'a relationship that\'s heavy',
  grief: 'grief',
  work: 'work pressure',
  family: 'family strain',
  loneliness: 'loneliness',
  sleep: 'sleep difficulty',
  parenting: 'being a new parent',
  change: 'a season of change',
  self_worth: 'feeling not enough',
};

// Maps the legacy life-experience ids (used by useFocusAreas) into our carrying keys.
const EXPERIENCE_TO_CARRYING: Record<string, CarryingKey> = {
  mind_wont_switch_off: 'anxiety',
  feel_overwhelmed: 'stress',
  burnt_out: 'burnout',
  emotionally_exhausted: 'burnout',
  worried_about_relationship: 'relationship',
  conflict_with_family: 'family',
  grieving_someone: 'grief',
  feel_lonely: 'loneliness',
  cant_sleep: 'sleep',
  not_good_enough: 'self_worth',
};

export function carryingKeysFromAny(values: string[]): CarryingKey[] {
  const out = new Set<CarryingKey>();
  for (const v of values) {
    if (v in CARRYING_LABELS) out.add(v as CarryingKey);
    else if (EXPERIENCE_TO_CARRYING[v]) out.add(EXPERIENCE_TO_CARRYING[v]);
  }
  return Array.from(out);
}

/* -------------------------- Path matrix -------------------------- */

type Variant = {
  theme: string;
  morning: { title: string; sub: string; to: string };
  midday: { title: string; sub: string; to: string };
  evening: { title: string; sub: string; to: string };
};

const FALLBACK: Variant = {
  theme: 'Feeling more like yourself',
  morning: { title: '2-minute grounding', sub: 'A small way back to you.', to: '/skills' },
  midday: { title: 'Reflection', sub: 'Even one line is enough.', to: '/journal/new' },
  evening: { title: 'Wind down', sub: 'A short ritual to close the day.', to: '/ritual/evening' },
};

const MATRIX: Partial<Record<CarryingKey, Partial<Record<MoodBucket, Variant>>>> = {
  burnout: {
    low: {
      theme: 'Rest without guilt',
      morning: { title: '2-minute check-in', sub: 'No stretching, no pressure.', to: '/check-in' },
      midday: { title: 'Energy audit', sub: 'What\'s draining you, what\'s restoring.', to: '/journal/new?prompt=energy-audit' },
      evening: { title: 'Permission to switch off', sub: 'Close the day with one slow breath.', to: '/ritual/evening' },
    },
    overwhelmed: {
      theme: 'One thing at a time',
      morning: { title: 'Pick one priority', sub: 'Just one — everything else can wait.', to: '/journal/new?prompt=one-priority' },
      midday: { title: 'Step away for two minutes', sub: 'A reset is allowed.', to: '/skills' },
      evening: { title: 'Soft close', sub: 'Let the day end without a checklist.', to: '/ritual/evening' },
    },
    steady: {
      theme: 'Protecting your bandwidth',
      morning: { title: 'Set the bar low today', sub: 'Steady beats heroic.', to: '/check-in' },
      midday: { title: 'Energy audit', sub: 'Notice what\'s draining you.', to: '/journal/new?prompt=energy-audit' },
      evening: { title: 'Switch off intentionally', sub: 'Close one tab, close the day.', to: '/ritual/evening' },
    },
  },
  grief: {
    overwhelmed: {
      theme: 'Making space for your feelings',
      morning: { title: 'Name what you\'re feeling', sub: 'Even unnamed, it counts.', to: '/check-in' },
      midday: { title: 'Memory reflection', sub: 'Write to or about them.', to: '/journal/new?prompt=memory' },
      evening: { title: 'Gentle self-care', sub: 'Something small and kind.', to: '/ritual/evening' },
    },
    low: {
      theme: 'Gentle today',
      morning: { title: 'Sit with what is', sub: 'No need to perform okay.', to: '/check-in' },
      midday: { title: 'A line for them', sub: 'One sentence is enough.', to: '/journal/new?prompt=memory' },
      evening: { title: 'Gentle self-care', sub: 'Warmth, light, slowness.', to: '/ritual/evening' },
    },
  },
  relationship: {
    angry: {
      theme: 'Respond instead of react',
      morning: { title: 'Pause before texting', sub: 'A breath, then maybe a message.', to: '/skills' },
      midday: { title: 'Identify what you need', sub: 'Underneath the anger is a need.', to: '/journal/new?prompt=needs' },
      evening: { title: 'Journal before bed', sub: 'Let the day land on paper, not on them.', to: '/journal/new' },
    },
    overwhelmed: {
      theme: 'Steady yourself first',
      morning: { title: 'Ground your body', sub: 'Before the conversation, before the day.', to: '/skills' },
      midday: { title: 'Name what you need', sub: 'From them — and from yourself.', to: '/journal/new?prompt=needs' },
      evening: { title: 'Set down today', sub: 'A short ritual to close the day.', to: '/ritual/evening' },
    },
  },
  anxiety: {
    overwhelmed: {
      theme: 'Coming back to the present',
      morning: { title: '5-4-3-2-1 grounding', sub: 'Senses before thoughts.', to: '/skills' },
      midday: { title: 'Name the worry', sub: 'Putting it on paper shrinks it.', to: '/journal/new?prompt=worry' },
      evening: { title: 'Wind down', sub: 'A slower body teaches a calmer mind.', to: '/ritual/evening' },
    },
    low: {
      theme: 'Softening the day',
      morning: { title: 'Slow breath, slow start', sub: 'Two minutes is enough.', to: '/skills' },
      midday: { title: 'One worry on paper', sub: 'Just one.', to: '/journal/new?prompt=worry' },
      evening: { title: 'Wind down', sub: 'Close the day gently.', to: '/ritual/evening' },
    },
  },
  stress: {
    overwhelmed: {
      theme: 'Lowering the volume',
      morning: { title: 'Two-minute reset', sub: 'Body first, plan after.', to: '/skills' },
      midday: { title: 'Brain dump', sub: 'Everything in your head, on the page.', to: '/journal/new?prompt=brain-dump' },
      evening: { title: 'Wind down', sub: 'Set the day down.', to: '/ritual/evening' },
    },
  },
  loneliness: {
    low: {
      theme: 'A little connection today',
      morning: { title: 'Check in with yourself first', sub: 'Before reaching out.', to: '/check-in' },
      midday: { title: 'One small reach', sub: 'A message, a wave, a call.', to: '/journal/new?prompt=connection' },
      evening: { title: 'Wind down', sub: 'Kindness towards yourself counts as company.', to: '/ritual/evening' },
    },
  },
  self_worth: {
    low: {
      theme: 'Speaking to yourself kindly',
      morning: { title: 'One kind sentence', sub: 'Say it to yourself out loud.', to: '/check-in' },
      midday: { title: 'Where did "not enough" come from?', sub: 'Curiosity, not judgment.', to: '/journal/new?prompt=self-worth' },
      evening: { title: 'Wind down', sub: 'You don\'t have to earn rest.', to: '/ritual/evening' },
    },
  },
};

/* -------------------------- Builder -------------------------- */

export function buildTodaysPath({ carrying, customCarrying, mood, stress, tags }: BuildArgs): TodaysPath {
  const keys = carryingKeysFromAny(carrying);
  const primary = keys[0];
  const bucket = moodBucketFrom(mood ?? null, stress ?? null, tags ?? []);

  const variants = primary ? MATRIX[primary] : undefined;
  const variant =
    variants?.[bucket] ??
    variants?.['low'] ??
    variants?.['overwhelmed'] ??
    variants?.['steady'] ??
    FALLBACK;

  const carryingLabel = customCarrying?.trim()
    ? customCarrying.trim().toLowerCase()
    : primary
      ? CARRYING_LABELS[primary]
      : 'feeling like yourself';

  return {
    theme: variant.theme,
    carryingLabel,
    moodBucket: bucket,
    steps: [
      { time: 'Morning', ...variant.morning },
      { time: 'Midday', ...variant.midday },
      { time: 'Evening', ...variant.evening },
    ],
  };
}
