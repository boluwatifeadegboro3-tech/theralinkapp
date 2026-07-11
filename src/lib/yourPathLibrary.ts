/**
 * Today's Path generator — combines what the user is carrying (life_context)
 * with how they feel today to produce a personalised 3-step plan.
 *
 * Designed to feel like a therapist's gentle daily nudge:
 *  - Human, second-person themes (no abstract programme names).
 *  - A grammatically clean "why" line that names what the user told the app.
 *  - Three concrete, verb-led steps with **different kinds** per day, varied
 *    per life-context (burnout ≠ breakup ≠ grief).
 *  - Time-of-day labels switch to "Right now / Later today / Tonight"
 *    based on the device clock.
 */

export type MoodBucket = 'low' | 'overwhelmed' | 'angry' | 'flat' | 'steady';

export type LifeContextKey =
  | 'anxiety'
  | 'stress'
  | 'burnout'
  | 'relationship'
  | 'breakup'
  | 'grief'
  | 'work'
  | 'family'
  | 'loneliness'
  | 'sleep'
  | 'parenting'
  | 'change'
  | 'self_worth';

export type StepKind = 'check-in' | 'journal' | 'skill' | 'tool' | 'rest' | 'companion' | 'micro';

export interface PathStep {
  /** Conversational time-of-day label shown in the UI. */
  when: 'Right now' | 'Later today' | 'Tonight';
  title: string;
  sub: string;
  to: string;
  kind: StepKind;
}

export interface TodaysPath {
  /** Human, second-person theme. */
  theme: string;
  /** 1–2 sentence personalised reason this plan looks the way it does. */
  why: string;
  /** Plain-language label of the primary thing they're carrying. */
  lifeContextLabel: string;
  moodBucket: MoodBucket;
  steps: PathStep[];
  /** Optional opening line: "Last week you mentioned …". Empty if nothing meaningful. */
  memoryLine?: string;
}

interface BuildArgs {
  /** Internal/UI ids of what the user is carrying. */
  lifeContext: string[];
  customLifeContext?: string;
  mood?: number | null;
  stress?: number | null;
  tags?: string[];
  /** Optional recent notes the system has remembered. Caller must already
   *  have extracted the user's actual answer text (not prompt questions). */
  memorySnippets?: string[];
  /** Override "now" for tests. */
  now?: Date;
}

/* -------------------------- Mood bucket -------------------------- */

const ANGRY_TAGS = new Set(['angry', 'frustrated', 'irritated', 'resentful', 'rage']);
const OVERWHELMED_TAGS = new Set(['overwhelmed', 'panicked', 'anxious', 'racing', 'spiraling']);
const LOW_TAGS = new Set(['sad', 'low', 'hopeless', 'tearful', 'numb', 'tired', 'exhausted']);

export function moodBucketFrom(
  mood: number | null | undefined,
  stress: number | null | undefined,
  tags: string[] = [],
): MoodBucket {
  const t = tags.map((x) => x.toLowerCase());
  if (t.some((x) => ANGRY_TAGS.has(x))) return 'angry';
  if ((stress ?? 0) >= 7 || t.some((x) => OVERWHELMED_TAGS.has(x))) return 'overwhelmed';
  if ((mood ?? 6) <= 4 || t.some((x) => LOW_TAGS.has(x))) return 'low';
  if ((mood ?? 6) <= 5) return 'flat';
  return 'steady';
}

/* -------------------------- Life context mapping -------------------------- */

const LIFE_CONTEXT_LABELS: Record<LifeContextKey, string> = {
  anxiety: 'anxiety',
  stress: 'stress',
  burnout: 'burnout',
  relationship: "a relationship that's heavy",
  breakup: 'a breakup',
  grief: 'grief',
  work: 'work pressure',
  family: 'family strain',
  loneliness: 'loneliness',
  sleep: 'sleep difficulty',
  parenting: 'being a new parent',
  change: 'a season of change',
  self_worth: 'feeling not enough',
};

// Maps onboarding life-experience ids onto our internal life-context keys.
const EXPERIENCE_TO_LIFE_CONTEXT: Record<string, LifeContextKey> = {
  mind_wont_switch_off: 'anxiety',
  feel_overwhelmed: 'stress',
  burnt_out: 'burnout',
  emotionally_exhausted: 'burnout',
  worried_about_relationship: 'relationship',
  going_through_breakup: 'breakup',
  conflict_with_family: 'family',
  grieving_someone: 'grief',
  feel_lonely: 'loneliness',
  cant_sleep: 'sleep',
  not_good_enough: 'self_worth',
  big_life_change: 'change',
  new_parent: 'parenting',
};

export function lifeContextKeysFromAny(values: string[]): LifeContextKey[] {
  const out = new Set<LifeContextKey>();
  for (const v of values) {
    if (v in LIFE_CONTEXT_LABELS) out.add(v as LifeContextKey);
    else if (EXPERIENCE_TO_LIFE_CONTEXT[v]) out.add(EXPERIENCE_TO_LIFE_CONTEXT[v]);
  }
  return Array.from(out);
}

/* -------------------------- Time of day -------------------------- */

function whenFromHour(hour: number): PathStep['when'] {
  if (hour < 12) return 'Right now';
  if (hour < 18) return 'Later today';
  return 'Tonight';
}

/* -------------------------- Step pool per life-context -------------------------- */

type StepTemplate = Omit<PathStep, 'when'>;

/**
 * Every step is verb-led and concrete: the title tells the user exactly
 * what they'll do, the sub explains the why in one line.
 */
const STEP_POOL: Record<LifeContextKey, StepTemplate[]> = {
  burnout: [
    { kind: 'micro', title: 'Choose one thing that actually matters today', sub: 'Everything else is optional.', to: '/journal/new?prompt=one-priority' },
    { kind: 'journal', title: 'Name what is draining you most', sub: '\'Don\'t fix it yet. just put words on it.', to: '/journal/new?prompt=energy-audit' },
    { kind: 'rest', title: 'Cancel one non-essential thing tonight', sub: 'Permission to switch off.', to: '/ritual/evening' },
    { kind: 'skill', title: 'Take a 10-minute walk away from screens', sub: 'Your nervous system needs the gap.', to: '/skill-library' },
    { kind: 'companion', title: 'Tell Thera what you are behind on', sub: 'Just saying it out loud lifts some weight.', to: '/support-chat' },
  ],
  breakup: [
    { kind: 'micro', title: '\'Don\'t open their profile for the next hour', sub: 'A small win for you, not for them.', to: '/skill-library' },
    { kind: 'journal', title: 'Write one line about the hardest feeling right now', sub: 'Naming it loosens its grip.', to: '/journal/new?prompt=hardest-feeling' },
    { kind: 'journal', title: 'List three things you still have that matter', sub: '\'They don\'t have to be big.', to: '/journal/new?prompt=still-have' },
    { kind: 'skill', title: 'Two minutes of slow breathing when the urge to text hits', sub: 'Give the wave time to pass.', to: '/skill-library' },
    { kind: 'companion', title: 'Talk it through with Thera for five minutes', sub: 'No judgment, no advice unless you ask.', to: '/support-chat' },
  ],
  grief: [
    { kind: 'check-in', title: 'Name one emotion without trying to fix it', sub: 'Even an unnamed feeling still counts.', to: '/check-in' },
    { kind: 'journal', title: 'Write down one memory that still makes you smile', sub: 'Catch it before it fades.', to: '/journal/new?prompt=memory' },
    { kind: 'rest', title: 'Let rest be the whole plan tonight', sub: '\'You don\'t have to do anything more.', to: '/ritual/evening' },
    { kind: 'journal', title: 'Write one sentence to them', sub: 'Just one line is enough.', to: '/journal/new?prompt=letter' },
    { kind: 'companion', title: 'Sit with Thera for a few minutes', sub: 'Being heard is sometimes the whole thing.', to: '/support-chat' },
  ],
  anxiety: [
    { kind: 'skill', title: '5-4-3-2-1 grounding', sub: 'Senses pull you out of the spiral.', to: '/skill-library' },
    { kind: 'journal', title: 'Write the worry on one line', sub: 'Putting it down shrinks it.', to: '/journal/new?prompt=worry' },
    { kind: 'tool', title: 'Two minutes of slow breathing', sub: 'Breathing is the fastest way to tell your body it is safe.', to: '/emergency-calm' },
    { kind: 'micro', title: 'Cold water on your wrists', sub: 'A quick body reset when things feel tight.', to: '/skill-library' },
    { kind: 'rest', title: 'A 10-minute screens-off wind down', sub: 'A calmer body teaches a calmer mind.', to: '/ritual/evening' },
    { kind: 'check-in', title: 'Notice one thing that shifted today', sub: 'Even small shifts count.', to: '/check-in' },
  ],
  stress: [
    { kind: 'micro', title: 'Two minutes of box breathing', sub: 'Body first, plan after.', to: '/skill-library' },
    { kind: 'journal', title: 'Brain-dump everything in your head onto the page', sub: 'No filter, no order.', to: '/journal/new?prompt=brain-dump' },
    { kind: 'rest', title: 'Close the day with a three-line wrap up', sub: 'Mark the end on purpose.', to: '/ritual/evening' },
    { kind: 'micro', title: 'Pick one priority for the day', sub: 'Just one. the rest can wait.', to: '/journal/new?prompt=one-priority' },
    { kind: 'companion', title: 'Tell Thera what is loudest right now', sub: 'A few sentences is plenty.', to: '/support-chat' },
  ],
  relationship: [
    { kind: 'micro', title: 'Take three slow breaths before you reply', sub: 'A pause, then maybe a message.', to: '/skill-library' },
    { kind: 'journal', title: 'Write what you actually need from them in one line', sub: 'Underneath the frustration is a need.', to: '/journal/new?prompt=needs' },
    { kind: 'journal', title: 'Let the day land on the page, not on them', sub: 'A short journal before bed.', to: '/journal/new' },
    { kind: 'skill', title: 'Ground your body for two minutes first', sub: 'A calm body has the conversation better.', to: '/skill-library' },
    { kind: 'companion', title: 'Rehearse the words out loud with Thera', sub: 'Try them here before you say them.', to: '/support-chat' },
  ],
  family: [
    { kind: 'micro', title: 'Say "no" to one small ask today', sub: 'Even a sentence in your head counts.', to: '/journal/new?prompt=boundary' },
    { kind: 'journal', title: 'Write the role you keep getting pulled into', sub: 'Naming the pattern loosens it.', to: '/journal/new?prompt=family-role' },
    { kind: 'rest', title: 'Block out one quiet hour tonight', sub: 'That hour belongs to you.', to: '/ritual/evening' },
    { kind: 'companion', title: 'Talk the dynamic through with Thera', sub: 'Sometimes naming it is enough.', to: '/support-chat' },
  ],
  work: [
    { kind: 'micro', title: 'Cap the day at one big thing', sub: '\'You\'ll still have done enough.', to: '/journal/new?prompt=one-priority' },
    { kind: 'journal', title: 'Write where the pressure is actually coming from', sub: 'Yourself, or somewhere else?', to: '/journal/new?prompt=pressure-source' },
    { kind: 'rest', title: 'Close the laptop on purpose tonight', sub: 'Mark the end of the workday.', to: '/ritual/evening' },
    { kind: 'skill', title: 'Two minutes of breathing between tasks', sub: 'Reset before the next thing lands.', to: '/skill-library' },
  ],
  loneliness: [
    { kind: 'check-in', title: 'Check in with yourself first', sub: 'Before reaching out to anyone else.', to: '/check-in' },
    { kind: 'micro', title: 'Send one short message to someone you trust', sub: 'A line is enough.', to: '/journal/new?prompt=connection' },
    { kind: 'companion', title: 'Sit with Thera for five minutes', sub: 'Kindness towards yourself counts as company.', to: '/support-chat' },
    { kind: 'rest', title: 'Make the evening feel held. warm light, slow pace', sub: 'Small softness, on purpose.', to: '/ritual/evening' },
  ],
  sleep: [
    { kind: 'skill', title: 'Ten minutes of daylight on your face this morning', sub: 'Light is the strongest sleep cue you have.', to: '/skill-library' },
    { kind: 'journal', title: 'Write down what was running through your head last night', sub: '\'Put it on the page so it doesn\'t come back tonight.', to: '/journal/new?prompt=sleep-thoughts' },
    { kind: 'rest', title: 'Phone out of the bedroom an hour before sleep', sub: 'Screens off, lights dim.', to: '/ritual/evening' },
  ],
  parenting: [
    { kind: 'check-in', title: 'Check your own state first', sub: 'Before you respond to anyone else.', to: '/check-in' },
    { kind: 'micro', title: 'Take one ten-minute pocket of time for yourself', sub: 'Tiny counts.', to: '/journal/new?prompt=for-me' },
    { kind: 'rest', title: '\'Rest when you can, not when you feel you\'ve earned it', sub: 'Both can be true.', to: '/ritual/evening' },
  ],
  change: [
    { kind: 'journal', title: '\'Write what is actually new. and what hasn\'t changed', sub: 'Sorting the two helps.', to: '/journal/new?prompt=whats-new' },
    { kind: 'micro', title: 'Anchor the day with one repeated thing', sub: 'Same time, same small ritual.', to: '/check-in' },
    { kind: 'rest', title: 'Close the day softly', sub: 'Change is tiring even when it is good.', to: '/ritual/evening' },
  ],
  self_worth: [
    { kind: 'micro', title: 'Say one kind sentence to yourself out loud', sub: 'Even if it feels awkward.', to: '/check-in' },
    { kind: 'journal', title: 'Write where "not enough" first came from', sub: 'Curiosity, not judgment.', to: '/journal/new?prompt=self-worth' },
    { kind: 'rest', title: 'A quiet evening with no conditions on it', sub: '\'You don\'t have to earn rest.', to: '/ritual/evening' },
  ],
};

const GENERIC_POOL: StepTemplate[] = [
  { kind: 'check-in', title: 'A two-minute check in with yourself', sub: 'A small way back to you.', to: '/check-in' },
  { kind: 'journal', title: 'Write one honest line about today', sub: '\'Whatever\'s true.', to: '/journal/new' },
  { kind: 'skill', title: 'One minute of grounding', sub: 'Senses before thoughts.', to: '/skill-library' },
  { kind: 'rest', title: 'Close the day with a short ritual', sub: 'Mark the end on purpose.', to: '/ritual/evening' },
];

/* -------------------------- Themes & "why" -------------------------- */

const THEMES_BY_BUCKET: Record<MoodBucket, string> = {
  overwhelmed: 'Today, one thing at a time.',
  low: 'Today, be gentle with yourself.',
  angry: 'Today, give the feeling room before the reply.',
  flat: 'Today, a small steady day.',
  steady: 'Today, one small thing.',
};

const THEMES_BY_CONTEXT: Partial<Record<LifeContextKey, string>> = {
  burnout: 'Today, less is enough.',
  grief: 'Today, gentle is enough.',
  anxiety: 'Today, one thing at a time.',
  stress: 'Today, steady is the goal.',
  breakup: 'Today, be gentle with yourself.',
  loneliness: 'Today, a little warmth counts.',
  sleep: 'Today, lower the load.',
  relationship: 'Today, a softer answer.',
  family: 'Today, a quiet boundary.',
  work: 'Today, one priority is enough.',
  parenting: 'Today, you count too.',
  change: 'Today, one anchor at a time.',
  self_worth: 'Today, a kinder voice.',
};

function pickThemeFor(bucket: MoodBucket, lc?: LifeContextKey): string {
  if (lc && THEMES_BY_CONTEXT[lc]) return THEMES_BY_CONTEXT[lc]!;
  return THEMES_BY_BUCKET[bucket];
}

/** Subject clause for the why line — never combines a noun with an adjective. */
const WHY_SUBJECT_BY_CONTEXT: Record<LifeContextKey, string> = {
  stress: 'stress has been part of your week',
  burnout: '\'you\'ve been running on empty',
  anxiety: 'anxiety has been loud this week',
  grief: '\'grief doesn\'t follow a schedule',
  breakup: 'a breakup is still close',
  relationship: 'a heavy relationship has been on your mind',
  work: 'work has been pressing',
  loneliness: 'loneliness has been close this week',
  sleep: 'sleep has been broken',
  family: 'family strain has been with you',
  parenting: '\'you\'ve been holding a lot as a parent',
  change: '\'you\'re in a season of change',
  self_worth: '\'you\'ve been hard on yourself',
};

const WHY_TAIL_BY_BUCKET: Record<MoodBucket, string> = {
  overwhelmed: '\'today\'s plan focuses on lowering the load',
  low: '\'today\'s plan keeps things small',
  angry: '\'today\'s plan makes space before you react',
  flat: '\'today\'s plan stays gentle',
  steady: '\'today\'s plan keeps your rhythm steady',
};

function buildWhy(args: {
  primary?: LifeContextKey;
  customLabel?: string;
  bucket: MoodBucket;
  tags: string[];
}): string {
  let subject: string;
  if (args.primary) {
    subject = WHY_SUBJECT_BY_CONTEXT[args.primary];
  } else if (args.customLabel) {
    subject = `${args.customLabel} has been with you`;
  } else {
    const t = args.tags.map((x) => x.toLowerCase());
    if (t.some((x) => LOW_TAGS.has(x))) subject = '\'you\'ve been feeling tired lately';
    else if (t.some((x) => OVERWHELMED_TAGS.has(x))) subject = 'this week has felt stretched';
    else if (t.some((x) => ANGRY_TAGS.has(x))) subject = 'things have felt on edge';
    else subject = 'today has its own weight';
  }
  return `Because ${subject}, ${WHY_TAIL_BY_BUCKET[args.bucket]}.`;
}

function buildMemoryLine(snippets: string[] | undefined): string | undefined {
  if (!snippets || snippets.length === 0) return undefined;
  for (const raw of snippets) {
    const s = (raw || '').trim();
    if (!s) continue;
    // Reject anything that still looks like a prompt question.
    if (s.endsWith('?')) continue;
    // Reject anything that looks like a Q — A composite.
    if (/\?\s*[—–-]\s*/.test(s)) continue;
    // Substantive answers only.
    const words = s.split(/\s+/).filter(Boolean);
    if (words.length <= 5) continue;
    const clean = s.length > 110 ? s.slice(0, 107).trimEnd() + '…' : s;
    return `\'Last week you mentioned ${clean}. Let\'s keep today simple.`;
  }
  return undefined;
}

/* -------------------------- Builder -------------------------- */

function pickDiverseSteps(pool: StepTemplate[], seed: number): StepTemplate[] {
  if (pool.length <= 3) {
    const out = [...pool];
    for (const g of GENERIC_POOL) {
      if (out.length >= 3) break;
      if (!out.some((s) => s.kind === g.kind)) out.push(g);
    }
    return out.slice(0, 3);
  }
  const start = ((seed % pool.length) + pool.length) % pool.length;
  const ordered = [...pool.slice(start), ...pool.slice(0, start)];
  const chosen: StepTemplate[] = [];
  const usedKinds = new Set<StepKind>();
  for (const s of ordered) {
    if (usedKinds.has(s.kind)) continue;
    chosen.push(s);
    usedKinds.add(s.kind);
    if (chosen.length === 3) break;
  }
  while (chosen.length < 3 && ordered.length > chosen.length) {
    const next = ordered[chosen.length];
    if (!chosen.includes(next)) chosen.push(next);
  }
  return chosen.slice(0, 3);
}

function todaySeed(now: Date): number {
  return now.getFullYear() * 1000 + (now.getMonth() + 1) * 50 + now.getDate();
}

export function buildTodaysPath({
  lifeContext,
  customLifeContext,
  mood,
  stress,
  tags,
  memorySnippets,
  now,
}: BuildArgs): TodaysPath {
  const when = now ?? new Date();
  const keys = lifeContextKeysFromAny(lifeContext);
  const primary = keys[0];
  const bucket = moodBucketFrom(mood ?? null, stress ?? null, tags ?? []);

  const pool = primary ? STEP_POOL[primary] : GENERIC_POOL;
  const templates = pickDiverseSteps(pool, todaySeed(when));

  const hour = when.getHours();
  const startWhen = whenFromHour(hour);
  const sequence: PathStep['when'][] =
    startWhen === 'Right now'
      ? ['Right now', 'Later today', 'Tonight']
      : startWhen === 'Later today'
        ? ['Later today', 'Tonight', 'Right now']
        : ['Tonight', 'Right now', 'Later today'];

  const steps: PathStep[] = templates.map((t, i) => ({ when: sequence[i] ?? 'Later today', ...t }));

  const customLabel = customLifeContext?.trim().toLowerCase();
  const lcLabel = customLabel
    ? customLabel
    : primary
      ? LIFE_CONTEXT_LABELS[primary]
      : 'a lot right now';

  const theme = pickThemeFor(bucket, primary);
  const why = buildWhy({ primary, customLabel, bucket, tags: tags ?? [] });
  const memoryLine = buildMemoryLine(memorySnippets);

  return {
    theme,
    why,
    lifeContextLabel: lcLabel,
    moodBucket: bucket,
    steps,
    memoryLine,
  };
}
