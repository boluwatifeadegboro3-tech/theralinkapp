import { isStuckAnswer } from '@/lib/worryTreeIdeas';

/** "I don't know", "not sure", "no idea" and the like, as the whole answer. */
export function saysDontKnow(text: string): boolean {
  const t = text.trim().toLowerCase().replace(/[.!?…]+$/, '').replace(/\s+/g, ' ');
  if (!t) return false;
  return isStuckAnswer(t)
    || /^(i (really |honestly |just )?(don'?t|do not|dont) know( yet| what to do| what i will do| what i would do)?|i'?m not sure( yet)?|i am not sure( yet)?|no clue|dunno|i have no idea|not sure yet|don'?t know|i can'?t think of anything)$/.test(t);
}

/** A question about what the person will do next, where a first step can be offered. */
export function asksWhatToDo(question: string): boolean {
  return /\b(will you|could you|can you|are you going to|would you like to)\b.*\b(do|try|say|take|start|change|ask)\b|\b(first|next|one|small(est)?) (step|thing|action)\b|\bplan\b|\bwhat (will|could|can) (you|help)\b/i.test(question);
}

/**
 * Inner critic: which of the exercise's three kinder examples (tired, failing,
 * alone) fits the harsh words written, closest first. With no match the order
 * is unchanged.
 */
export function kinderExampleOrder(critic: string): number[] {
  const tests = [
    /lazy|tired|useless|can'?t be bothered|unmotivated|slow|behind|procrastinat/i,
    /fail|stupid|idiot|not good enough|mess(ed)? up|wrong|mistake|worthless|hopeless|bad at/i,
    /nobody|no one|alone|lonely|unlov|hate[sd]? me|likes? me|boring|annoying|burden|ugly/i,
  ];
  const hits = tests.map((t, i) => (t.test(critic) ? i : -1)).filter((i) => i >= 0);
  return [...hits, ...[0, 1, 2].filter((i) => !hits.includes(i))];
}
