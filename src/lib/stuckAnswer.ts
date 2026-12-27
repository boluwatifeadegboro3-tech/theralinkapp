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
