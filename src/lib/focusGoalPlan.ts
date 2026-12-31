/**
 * Area-specific outcomes and a concrete practice schedule for a wellbeing focus.
 * Outcomes are stored verbatim in wellbeing_goals.desired_outcome.
 */
export interface PlanStep {
  when: string;
  title: string;
  why: string;
  minutes: number;
  to: string;
}

export const AREA_OUTCOMES: Record<string, string[]> = {
  mood: [
    'Have more days that feel okay or better',
    'Notice low moods earlier and respond to them',
    'Do one thing I enjoy most days',
    'Feel less flat in the evenings',
  ],
  stress: [
    'Catch overwhelm before it spirals',
    'Switch off after work or study',
    'Feel less tense in my body',
    'Handle busy days without shutting down',
  ],
  energy: [
    'Get through the afternoon without crashing',
    'Wake up with a bit more in the tank',
    'Pace my day so I am not running on empty',
    'Move my body a little most days',
  ],
  sleep: [
    'Fall asleep without racing thoughts',
    'Wake up feeling more rested',
    'Keep a steadier bedtime',
    'Get back to sleep when I wake at night',
  ],
  emotional: [
    'Calm down faster when feelings hit hard',
    'Name what I am feeling instead of being swept up',
    'React less and choose my response more',
    'Feel steadier day to day',
  ],
};

const DAILY: Record<string, PlanStep[]> = {
  mood: [
    { when: 'Morning', title: 'Two-minute check-in', why: 'Tracks your mood so change is real, not guessed.', minutes: 2, to: '/check-in' },
    { when: 'Afternoon', title: 'One small enjoyable thing', why: 'Low mood lifts with action first, motivation after.', minutes: 10, to: '/moments/low' },
    { when: 'Evening', title: 'Write down what is on your mind', why: 'Gets loose ends out of your head.', minutes: 5, to: '/journal/new' },
  ],
  stress: [
    { when: 'Morning', title: 'Two-minute check-in', why: 'Shows your stress level against your starting point.', minutes: 2, to: '/check-in' },
    { when: 'Midday', title: 'Clear one thing', why: 'Finishing one small task lowers pressure more than pushing through everything.', minutes: 10, to: '/moments/overwhelmed' },
    { when: 'Evening', title: 'Write down what is on your mind', why: 'Gets loose ends out of your head.', minutes: 5, to: '/journal/new' },
  ],
  energy: [
    { when: 'Morning', title: 'Two-minute check-in', why: 'Tracks energy so you can see what moves it.', minutes: 2, to: '/check-in' },
    { when: 'Afternoon', title: 'Cold reset', why: 'A quick physical lift instead of more caffeine.', minutes: 2, to: '/tools/cold-reset' },
    { when: 'Evening', title: 'Can\'t sleep guide', why: 'Better rest tonight means more energy tomorrow.', minutes: 8, to: '/moments/cant-sleep' },
  ],
  sleep: [
    { when: 'Morning', title: 'Two-minute check-in', why: 'Records how you slept last night.', minutes: 2, to: '/check-in' },
    { when: 'Evening', title: 'Write down tomorrow\'s worries', why: 'Stops them looping once the light is off.', minutes: 5, to: '/journal/new' },
    { when: 'Bedtime', title: 'Can\'t sleep guide', why: 'Slows your body down for sleep.', minutes: 8, to: '/moments/cant-sleep' },
  ],
  emotional: [
    { when: 'Morning', title: 'Two-minute check-in', why: 'Shows how steady you feel over time.', minutes: 2, to: '/check-in' },
    { when: 'When feelings hit', title: 'Name it to tame it', why: 'Naming a feeling reduces its intensity.', minutes: 3, to: '/tools/name-it' },
    { when: 'Evening', title: 'Write down what is on your mind', why: 'Gets loose ends out of your head.', minutes: 5, to: '/journal/new' },
  ],
};

export function dailySteps(areaKey: string): PlanStep[] {
  return DAILY[areaKey] ?? DAILY.mood;
}

/** Milestones spread across the chosen timeframe. */
export function milestones(timeframeDays: number) {
  const q = (f: number) => Math.max(1, Math.round(timeframeDays * f));
  return [
    { day: 1, title: 'Record your starting point', body: 'Do your first check-in so we know where you began.' },
    { day: q(0.25), title: 'Build the routine', body: 'Aim to do the daily steps on most days. Missing one is fine.' },
    { day: q(0.5), title: 'Halfway look', body: 'Compare where you are with your starting point and notice what helped.' },
    { day: q(0.75), title: 'Keep what works', body: 'Lean on the steps that helped and drop the ones that did not.' },
    { day: timeframeDays, title: 'Honest review', body: 'Look back, then keep going, set a new focus or take a break.' },
  ];
}
