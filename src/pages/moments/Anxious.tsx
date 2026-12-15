import { PenLine, Scale, ListChecks, Clock, ArrowRight } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Anxiety: pin down the exact worry, separate fact from prediction, then act on it or give it a time. */
export default function Anxious() {
  usePageMeta({ title: 'I feel anxious', description: 'When you feel anxious: name the exact worry, separate fact from prediction, then take one step or give it a set worry time.' });
  return (
    <GuidedStepsMoment
      momentId="anxious" route="/moments/anxious" resumeTitle="I feel anxious" toolType="anxious_write"
      headingPlain="When you feel" headingEmphasis="anxious"
      subtitle="Anxiety is easier to handle once you know exactly what it is about."
      howItWorks="Naming the worry, checking it against the facts and either acting on it or postponing it gives the mind something to do besides loop."
      steps={[
        { icon: PenLine, label: 'What exactly are you anxious about?', body: 'Be specific. One sentence is enough.', kind: 'write', field: 'worry', placeholder: 'I am worried that…' },
        { icon: Scale, label: 'Can you do anything about it today?', body: 'Pick the closest answer.', kind: 'choice', field: 'control', options: ['Yes, there is something I can do', 'Not today, but later', 'It is out of my hands'] },
        { icon: ListChecks, label: 'Fact or prediction?', body: 'Look at what you wrote. Which part has already happened, and which part is a guess about the future? The guess is the part to hold lightly.' },
        { icon: Clock, label: 'One step, or a worry time', body: 'If you can act, write the smallest step and when you will do it. If not, write the time today you will give this worry fifteen minutes.', kind: 'write', field: 'plan', placeholder: 'At … I will…' },
        { icon: ArrowRight, label: 'Back to the next thing', body: 'Choose the next ordinary task in front of you and give it your full attention for five minutes.', durationSeconds: 20 },
      ]}
      finishLabel="I have a plan for it" doneText="The worry has a place now, so it does not need all of your attention."
    />
  );
}
