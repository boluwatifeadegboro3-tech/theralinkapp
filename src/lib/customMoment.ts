/**
 * "Make your own Moment": the shape of a built plan and the checks that keep
 * whatever the custom-moment function returns safe to render as a Moment.
 */
export type CustomStepKind = 'choice' | 'write' | 'do';

export interface CustomStep {
  kind: CustomStepKind;
  label: string;
  body: string;
  options?: string[];
  placeholder?: string;
  seconds?: number;
}

export interface CustomPlan {
  about: string;
  title: string;
  steps: CustomStep[];
  createdAt: number;
}

import { matchTopic, topicSteps } from './customMomentTopics';

const MIN_STEPS = 3;
const MAX_STEPS = 6;

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

/** Keep only well-formed steps; null when too little is left to make a Moment. */
export function normalizePlan(raw: unknown, about: string, now = Date.now()): CustomPlan | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as { title?: unknown; steps?: unknown };
  if (!Array.isArray(r.steps)) return null;
  const steps: CustomStep[] = [];
  for (const s of r.steps) {
    if (!s || typeof s !== 'object') continue;
    const step = s as Record<string, unknown>;
    const kind: CustomStepKind = step.kind === 'choice' || step.kind === 'write' ? step.kind : 'do';
    const label = text(step.label, 60);
    const body = text(step.body, 280);
    if (!label || !body) continue;
    const out: CustomStep = { kind, label, body };
    if (kind === 'choice') {
      const options = Array.isArray(step.options) ? step.options.map((o) => text(o, 60)).filter(Boolean).slice(0, 5) : [];
      if (options.length < 2) continue;
      out.options = options;
    }
    if (kind === 'write') out.placeholder = text(step.placeholder, 80) || undefined;
    if (kind === 'do' && typeof step.seconds === 'number' && step.seconds >= 10 && step.seconds <= 180) out.seconds = Math.round(step.seconds);
    steps.push(out);
    if (steps.length === MAX_STEPS) break;
  }
  if (steps.length < MIN_STEPS) return null;
  return { about, title: text(r.title, 48) || 'Your Moment', steps, createdAt: now };
}

/**
 * Used when the function cannot be reached: steps for the situation the words
 * describe when one is recognised, otherwise practical problem-solving steps.
 */
export function fallbackPlan(about: string, t: (key: string, fallback: string) => string, now = Date.now()): CustomPlan {
  const topic = matchTopic(about);
  if (topic) return { about, createdAt: now, ...topicSteps(topic, t) };
  return {
    about,
    title: t('makeOwn.fallback.title', 'Your Moment'),
    createdAt: now,
    steps: [
      {
        kind: 'choice',
        label: t('makeOwn.fallback.s1Label', 'What is hardest about it right now?'),
        body: t('makeOwn.fallback.s1Body', 'Naming it helps you choose the right next step.'),
        options: [
          t('makeOwn.fallback.s1o1', 'I do not know what to do'),
          t('makeOwn.fallback.s1o2', 'It is out of my control'),
          t('makeOwn.fallback.s1o3', 'How I feel about it'),
          t('makeOwn.fallback.s1o4', 'Someone else involved'),
        ],
      },
      {
        kind: 'write',
        label: t('makeOwn.fallback.s2Label', 'The part you can act on'),
        body: t('makeOwn.fallback.s2Body', 'Even in a hard situation, part of it is usually yours to move. Write that part.'),
        placeholder: t('makeOwn.fallback.s2Placeholder', 'The part I can do something about is…'),
      },
      {
        kind: 'write',
        label: t('makeOwn.fallback.s3Label', 'Your smallest next step'),
        body: t('makeOwn.fallback.s3Body', 'Make it small enough to do today, in under ten minutes.'),
        placeholder: t('makeOwn.fallback.s3Placeholder', 'Today I will…'),
      },
      {
        kind: 'do',
        label: t('makeOwn.fallback.s4Label', 'Park the rest'),
        body: t('makeOwn.fallback.s4Body', 'The parts you cannot change today can wait. Pick a time to look at them again, and let them sit until then.'),
      },
    ],
  };
}
