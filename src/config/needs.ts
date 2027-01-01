/**
 * "What do you need right now?" in the Toolkit. Focus areas are about what
 * someone is going through; needs are about what would help in the next ten
 * minutes. Each need lists exercises shortest and gentlest first, plus one
 * daily practice (by its name in skill_library). `safe` never leads to an
 * exercise: it goes straight to human help.
 *
 * Order matters: when several are ticked, the earliest one here comes first.
 */
export type NeedId = 'safe' | 'calm' | 'sleep' | 'out' | 'understand' | 'say' | 'decide' | 'done' | 'alone' | 'kind';

export interface Need {
  id: NeedId;
  label: string;
  /** Toolkit tool ids, or a page for things that are not a Toolkit tool. */
  steps: (string | { path: string; title: string; time: string })[];
  practice?: string;
}

export const MAX_NEEDS = 3;

export const NEEDS: Need[] = [
  { id: 'calm', label: 'To calm down', steps: ['breathing', 'butterfly-tap'], practice: '5-4-3-2-1 Grounding' },
  { id: 'sleep', label: 'To sleep', steps: ['cant-sleep-settle', 'sleep-wind-down'], practice: 'Cognitive Shuffle' },
  { id: 'out', label: 'To let something out', steps: [{ path: '/journal/new', title: 'Write it out', time: '5 min' }, 'restless-release'], practice: 'Physical Release' },
  { id: 'understand', label: "To understand what I'm feeling", steps: [{ path: '/tools/name-it', title: 'Name the feeling', time: '1 min' }, 'trigger-tracker'], practice: 'Emotion Naming' },
  { id: 'say', label: 'To say something difficult', steps: ['ask-for-what-you-need', 'communication-templates'], practice: 'Start Softly' },
  { id: 'decide', label: 'To make a decision', steps: ['decide-options', 'values-compass'], practice: 'What Can I Control?' },
  { id: 'done', label: 'To get something done', steps: ['one-small-win', 'task-deescalator'], practice: 'Single-Task Sprint' },
  { id: 'alone', label: 'To feel less alone', steps: ['lonely-ease', 'reach-out'], practice: 'One Small Hello' },
  { id: 'kind', label: 'To be kinder to myself', steps: ['kind-to-yourself', 'worth-compassionate-letter'], practice: 'Self-Compassion Break' },
  { id: 'safe', label: 'To stay safe', steps: [] },
];

export type PlannedStep =
  | { kind: 'tool'; id: string }
  | { kind: 'page'; path: string; title: string; time: string }
  | { kind: 'practice'; name: string };

const toStep = (s: Need['steps'][number]): PlannedStep => (typeof s === 'string' ? { kind: 'tool', id: s } : { kind: 'page', ...s });

/** One thing to start with and two to follow. Practices not in the library are left out. */
export function planForNeeds(ids: NeedId[], practiceNames: ReadonlySet<string>): { first: PlannedStep; then: PlannedStep[] } | null {
  const chosen = NEEDS.filter((n) => ids.includes(n.id) && n.steps.length > 0).slice(0, MAX_NEEDS);
  if (!chosen.length) return null;
  const [lead, ...others] = chosen;
  const practiceOf = (n: Need): PlannedStep[] => (n.practice && practiceNames.has(n.practice) ? [{ kind: 'practice', name: n.practice }] : []);
  const rest: PlannedStep[] = [
    ...others.map((n) => toStep(n.steps[0])),
    ...(others.length ? practiceOf(others[0]) : []),
    ...(others.length ? [] : [toStep(lead.steps[1]), ...practiceOf(lead)]),
    ...others.map((n) => toStep(n.steps[1])),
  ];
  return { first: toStep(lead.steps[0]), then: rest.slice(0, 2) };
}
