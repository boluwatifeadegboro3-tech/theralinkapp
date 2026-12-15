import { PenLine, Scale, Compass, ListChecks, CheckCircle2 } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Overthinking: name the question, reality-test it, choose what would settle it, then write a decision script. */
export default function Overthinking() {
  usePageMeta({ title: "I'm overthinking", description: 'When you cannot stop going over a decision or question: reality-test it, choose what would settle it and write a short decision script.' });
  return (
    <GuidedStepsMoment
      momentId="overthinking" route="/moments/overthinking" resumeTitle="I'm overthinking" toolType="overthinking_reset"
      headingPlain="When you are" headingEmphasis="overthinking"
      subtitle="More thinking rarely settles it. A clear decision for now usually does."
      howItWorks="Testing the question against what you actually know, then writing a decision you can review later, gives your mind a reason to stop re-checking."
      steps={[
        { icon: PenLine, label: 'What are you stuck on?', body: 'Write the decision or question in one sentence.', kind: 'write', field: 'question', placeholder: 'I keep going over…' },
        { icon: Scale, label: 'Reality check', body: 'Ask yourself: what do I actually know? What am I assuming? Will this matter in a year?' },
        { icon: Compass, label: 'What would settle it?', body: 'Pick the closest.', kind: 'choice', field: 'settle', options: ['One more piece of information', 'Asking someone I trust', 'Just deciding', 'Nothing, it is a loop'] },
        { icon: ListChecks, label: 'Your decision script', body: 'Finish the sentence: "Given what I know now, I will … and I will look at it again on …"', kind: 'write', field: 'decision', placeholder: 'Given what I know now, I will…' },
        { icon: CheckCircle2, label: 'Close the loop', body: 'Say: "I have decided for now." When the thought comes back, answer it with your script instead of thinking it through again.' },
      ]}
      finishLabel="I have decided for now" doneText="You can review it later. For now, it is decided."
    />
  );
}
