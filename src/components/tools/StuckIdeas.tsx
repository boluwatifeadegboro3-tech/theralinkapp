import { useSay } from '@/i18n/plain';
import { worryTreeIdeas } from '@/lib/worryTreeIdeas';
import { asksWhatToDo, saysDontKnow } from '@/lib/stuckAnswer';

interface Props {
  /** What the person has typed. */
  answer: string;
  /** The question in English, to tell whether it asks for a next step. */
  question: string;
  /** English words for what the exercise is about: its name, the question, earlier answers. */
  about: string;
  /** The worked example for this exact question, already in the reader's language. */
  example?: string;
  /** Several of the exercise's own examples, when it has more than one that fits. */
  examples?: string[];
  onUse: (text: string) => void;
}

/**
 * Shown under an answer box when the person writes "I don't know": the worked
 * example for that question, and first steps that fit what they are working on.
 * Tapping one puts it in the box, where it can still be changed.
 */
export function StuckIdeas({ answer, question, about, example, examples, onUse }: Props) {
  const say = useSay();
  if (!saysDontKnow(answer)) return null;
  const steps = asksWhatToDo(question) ? worryTreeIdeas(about).map((idea) => say(idea)) : [];
  const own = [example, ...(examples ?? [])].map((e) => e?.trim()).filter((e): e is string => !!e);
  const ideas = [...new Set([...own, ...steps])].slice(0, 3);
  if (!ideas.length) return null;
  return (
    <div role="status" className="mt-3 rounded-[18px] border border-card-border bg-card p-4">
      <p className="text-[15px] font-semibold leading-snug text-foreground">{say("Since you said you don't know, here is something to try. Tap one to use it.")}</p>
      <div className="mt-3 grid gap-2">
        {ideas.map((idea) => (
          <button key={idea} type="button" onClick={() => onUse(idea)}
            className="min-h-11 rounded-2xl border border-border bg-background px-4 py-2.5 text-left text-[15px] leading-snug text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {idea}
          </button>
        ))}
      </div>
    </div>
  );
}
