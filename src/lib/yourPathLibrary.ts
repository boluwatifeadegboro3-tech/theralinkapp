/**
 * Today's Path generator — combines what the user is carrying (life_context)
 * with how they feel today to produce a personalised 3-step plan.
 *
 * Designed to feel like a therapist's gentle daily nudge:
 *  - Human, second-person themes (no abstract programme names).
 *  - A "why" line that names what the user actually told the app.
 *  - Three steps with **different kinds** of action per day, varied per
 *    life-context (burnout ≠ breakup ≠ grief).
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
  /** Optional recent notes the system has remembered. */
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
 * Each life-context has a pool of 4–6 genuinely different step templates.
 * The builder picks 3 with distinct `kind` values, so users don't get the
 * same shape of day twice (e.g. check-in → journal → wind-down).
 */
const STEP_POOL: Record<LifeContextKey, StepTemplate[]> = {
  burnout: [
    { kind: 'micro', title: 'Skip the pressure today', sub: 'Choose one thing that actually matters.', to: '/journal/new?prompt=one-priority' },
    { kind: 'journal', title: "What's draining your energy most?", sub: 'Name it. Don\'t fix it yet.', to: '/journal/new?prompt=energy-audit' },
    { kind: 'rest', title: 'What can wait until tomorrow?', sub: 'Permission to switch off.', to: '/ritual/evening' },
    { kind: 'skill', title: 'A two-minute body reset', sub: 'Before the next thing on the list.', to: '/skills' },
    { kind: 'companion', title: 'Tell Thera what you\'re behind on', sub: 'Just say it out loud.', to: '/support-chat' },
  ],
  breakup: [
    { kind: 'micro', title: 'Don\'t check their profile for the next hour', sub: 'A small win for you.', to: '/skills' },
    { kind: 'journal', title: "What's the hardest feeling right now?", sub: 'Put words on it.', to: '/journal/new?prompt=hardest-feeling' },
    { kind: 'journal', title: 'One thing you\'re grateful you still have', sub: 'It doesn\'t have to be big.', to: '/journal/new?prompt=still-have' },
    { kind: 'skill', title: 'Ground your body for two minutes', sub: 'When the urge to reach out hits.', to: '/skills' },
    { kind: 'companion', title: 'Talk it through with Thera', sub: 'No judgment, no advice unless you ask.', to: '/support-chat' },
  ],
  grief: [
    { kind: 'check-in', title: 'Name one emotion without judging it', sub: 'Even unnamed, it counts.', to: '/check-in' },
    { kind: 'journal', title: 'One memory that makes you smile', sub: 'Write it down before it fades.', to: '/journal/new?prompt=memory' },
    { kind: 'rest', title: 'Rest is enough today', sub: 'You don\'t have to do anything more.', to: '/ritual/evening' },
    { kind: 'journal', title: 'A line for them', sub: 'One sentence is enough.', to: '/journal/new?prompt=letter' },
    { kind: 'companion', title: 'Sit with Thera for a few minutes', sub: 'Sometimes just being heard helps.', to: '/support-chat' },
  ],
  anxiety: [
    { kind: 'skill', title: 'Try 5-4-3-2-1 grounding', sub: 'Senses before thoughts.', to: '/skills' },
    { kind: 'journal', title: 'Name the worry on paper', sub: 'Putting it down shrinks it.', to: '/journal/new?prompt=worry' },
    { kind: 'tool', title: 'A two-minute reset', sub: 'For when your chest tightens.', to: '/emergency-calm' },
    { kind: 'rest', title: 'A slower wind-down', sub: 'A calmer body teaches a calmer mind.', to: '/ritual/evening' },
    { kind: 'check-in', title: 'Notice what changed today', sub: 'Even small shifts count.', to: '/check-in' },
  ],
  stress: [
    { kind: 'micro', title: 'Two-minute reset', sub: 'Body first, plan after.', to: '/skills' },
    { kind: 'journal', title: 'Brain dump — everything in your head, on the page', sub: 'No filter.', to: '/journal/new?prompt=brain-dump' },
    { kind: 'rest', title: 'Set the day down', sub: 'A short ritual to close it.', to: '/ritual/evening' },
    { kind: 'micro', title: 'Pick one priority', sub: 'Just one — the rest can wait.', to: '/journal/new?prompt=one-priority' },
    { kind: 'companion', title: 'Tell Thera what\'s loudest right now', sub: 'A few sentences is plenty.', to: '/support-chat' },
  ],
  relationship: [
    { kind: 'micro', title: 'Pause before texting', sub: 'A breath, then maybe a message.', to: '/skills' },
    { kind: 'journal', title: 'What do you actually need from them?', sub: 'Underneath the frustration is a need.', to: '/journal/new?prompt=needs' },
    { kind: 'journal', title: 'Let the day land on paper, not on them', sub: 'A short journal before bed.', to: '/journal/new' },
    { kind: 'skill', title: 'Ground your body first', sub: 'Before the conversation.', to: '/skills' },
    { kind: 'companion', title: 'Rehearse it out loud with Thera', sub: 'Try the words before you say them.', to: '/support-chat' },
  ],
  family: [
    { kind: 'micro', title: 'One small boundary today', sub: 'Even a sentence in your head counts.', to: '/journal/new?prompt=boundary' },
    { kind: 'journal', title: 'What role do you keep getting pulled into?', sub: 'Notice the pattern.', to: '/journal/new?prompt=family-role' },
    { kind: 'rest', title: 'Protect a small piece of the evening', sub: 'It\'s yours.', to: '/ritual/evening' },
    { kind: 'companion', title: 'Talk through the dynamic with Thera', sub: 'Sometimes naming it is enough.', to: '/support-chat' },
  ],
  work: [
    { kind: 'micro', title: 'Cap the day at one big thing', sub: 'You\'ll still have done enough.', to: '/journal/new?prompt=one-priority' },
    { kind: 'journal', title: 'Where is the pressure actually coming from?', sub: 'Yourself, or somewhere else?', to: '/journal/new?prompt=pressure-source' },
    { kind: 'rest', title: 'Close the laptop on purpose', sub: 'Mark the end of the workday.', to: '/ritual/evening' },
    { kind: 'skill', title: 'Two minutes between tasks', sub: 'Reset before the next thing.', to: '/skills' },
  ],
  loneliness: [
    { kind: 'check-in', title: 'Check in with yourself first', sub: 'Before reaching out.', to: '/check-in' },
    { kind: 'micro', title: 'One small reach', sub: 'A message, a wave, a call.', to: '/journal/new?prompt=connection' },
    { kind: 'companion', title: 'A few minutes with Thera', sub: 'Kindness towards yourself counts as company.', to: '/support-chat' },
    { kind: 'rest', title: 'Make the evening feel held', sub: 'Warmth, light, slowness.', to: '/ritual/evening' },
  ],
  sleep: [
    { kind: 'skill', title: 'A slower morning, on purpose', sub: 'Light, water, no screens for ten.', to: '/skills' },
    { kind: 'journal', title: 'What was running through your head last night?', sub: 'Put it down so it doesn\'t come back tonight.', to: '/journal/new?prompt=sleep-thoughts' },
    { kind: 'rest', title: 'A wind-down with no input', sub: 'Screens off, dim the lights.', to: '/ritual/evening' },
  ],
  parenting: [
    { kind: 'check-in', title: 'Notice your own state first', sub: 'Before you respond to anyone else.', to: '/check-in' },
    { kind: 'micro', title: 'One thing only for you today', sub: 'Tiny counts.', to: '/journal/new?prompt=for-me' },
    { kind: 'rest', title: 'Rest when you can, not when it\'s "deserved"', sub: 'Both can be true.', to: '/ritual/evening' },
  ],
  change: [
    { kind: 'journal', title: 'What\'s actually new — and what isn\'t?', sub: 'Sorting helps.', to: '/journal/new?prompt=whats-new' },
    { kind: 'micro', title: 'One anchor in the day', sub: 'Same time, same small thing.', to: '/check-in' },
    { kind: 'rest', title: 'Close the day softly', sub: 'Change is tiring even when it\'s good.', to: '/ritual/evening' },
  ],
  self_worth: [
    { kind: 'micro', title: 'One kind sentence to yourself', sub: 'Out loud, if you can.', to: '/check-in' },
    { kind: 'journal', title: 'Where did "not enough" first come from?', sub: 'Curiosity, not judgment.', to: '/journal/new?prompt=self-worth' },
    { kind: 'rest', title: 'You don\'t have to earn rest', sub: 'A quiet evening, no conditions.', to: '/ritual/evening' },
  ],
};

const GENERIC_POOL: StepTemplate[] = [
  { kind: 'check-in', title: 'A two-minute check-in', sub: 'A small way back to you.', to: '/check-in' },
  { kind: 'journal', title: 'One line about today', sub: 'Whatever\'s honest.', to: '/journal/new' },
  { kind: 'skill', title: 'A grounding minute', sub: 'Senses before thoughts.', to: '/skills' },
  { kind: 'rest', title: 'Close the day gently', sub: 'A short ritual.', to: '/ritual/evening' },
];

/* -------------------------- Themes & "why" -------------------------- */

const THEMES_BY_BUCKET: Record<MoodBucket, string[]> = {
  overwhelmed: [
    'Let\'s take today one step at a time.',
    'Today isn\'t about pushing harder.',
    'Lower the volume on today.',
  ],
  low: [
    'Today, be gentle with yourself.',
    'You\'re allowed to do less today.',
    'A soft day counts.',
  ],
  angry: [
    'Today, give the feeling room before the reply.',
    'Slow down before you respond.',
  ],
  flat: [
    'A small, steady day.',
    'Nothing to prove today.',
  ],
  steady: [
    'A small investment in yourself today.',
    'Keep the rhythm going.',
  ],
};

function pickThemeFor(bucket: MoodBucket, lc?: LifeContextKey): string {
  // Light contextual overrides
  if (lc === 'burnout' && (bucket === 'low' || bucket === 'flat' || bucket === 'overwhelmed')) {
    return 'Today, be gentle with yourself.';
  }
  if (lc === 'breakup') return 'Today, one feeling at a time.';
  if (lc === 'grief') return 'Today, gentle is enough.';
  if (lc === 'relationship' && bucket === 'angry') return 'Slow down before you respond.';
  const pool = THEMES_BY_BUCKET[bucket];
  return pool[0];
}

function buildWhy(args: {
  lcLabel: string;
  bucket: MoodBucket;
  recentTagSummary?: string;
}): string {
  const tail =
    args.bucket === 'overwhelmed' ? 'today\'s plan focuses on lowering the load.'
    : args.bucket === 'low' ? 'today\'s plan keeps things small.'
    : args.bucket === 'angry' ? 'today\'s plan makes space before you react.'
    : args.bucket === 'flat' ? 'today\'s plan stays gentle.'
    : 'today\'s plan keeps your rhythm steady.';
  const recent = args.recentTagSummary ? ` and ${args.recentTagSummary}` : '';
  return `Because you\'ve been carrying ${args.lcLabel}${recent}, ${tail}`;
}

function summariseTags(tags: string[]): string | undefined {
  if (!tags || tags.length === 0) return undefined;
  const t = tags.map((x) => x.toLowerCase());
  if (t.some((x) => LOW_TAGS.has(x))) return 'feeling tired recently';
  if (t.some((x) => OVERWHELMED_TAGS.has(x))) return 'feeling stretched recently';
  if (t.some((x) => ANGRY_TAGS.has(x))) return 'feeling on-edge recently';
  return undefined;
}

function buildMemoryLine(snippets: string[] | undefined, lcLabel: string): string | undefined {
  if (!snippets || snippets.length === 0) return undefined;
  const last = snippets[0].trim();
  if (!last) return undefined;
  // Trim to a sentence-ish length
  const clean = last.length > 110 ? last.slice(0, 107) + '…' : last;
  return `Last week you mentioned ${clean}. Let\'s keep today simple.`;
}

/* -------------------------- Builder -------------------------- */

function pickDiverseSteps(pool: StepTemplate[], seed: number): StepTemplate[] {
  if (pool.length <= 3) {
    // Pad with generic if pool is small
    const out = [...pool];
    for (const g of GENERIC_POOL) {
      if (out.length >= 3) break;
      if (!out.some((s) => s.kind === g.kind)) out.push(g);
    }
    return out.slice(0, 3);
  }
  // Pick 3 templates with distinct kinds, rotated daily by seed.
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
  // If we couldn't fill 3 (every kind clashed), fall back to first 3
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

  // Assign conversational time-of-day to the three picked steps.
  const hour = when.getHours();
  const startWhen = whenFromHour(hour);
  const sequence: PathStep['when'][] =
    startWhen === 'Right now'
      ? ['Right now', 'Later today', 'Tonight']
      : startWhen === 'Later today'
        ? ['Later today', 'Tonight', 'Right now'] // last one is "tomorrow morning" conceptually but we keep three slots
        : ['Tonight', 'Right now', 'Later today'];

  const steps: PathStep[] = templates.map((t, i) => ({ when: sequence[i] ?? 'Later today', ...t }));

  const lcLabel = customLifeContext?.trim()
    ? customLifeContext.trim().toLowerCase()
    : primary
      ? LIFE_CONTEXT_LABELS[primary]
      : 'a lot right now';

  const theme = pickThemeFor(bucket, primary);
  const why = buildWhy({ lcLabel, bucket, recentTagSummary: summariseTags(tags ?? []) });
  const memoryLine = buildMemoryLine(memorySnippets, lcLabel);

  return {
    theme,
    why,
    lifeContextLabel: lcLabel,
    moodBucket: bucket,
    steps,
    memoryLine,
  };
}
