import { PenLine, Scale, ListChecks, Clock, Hand } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Spiralling: catch the thought on repeat, test it against the facts, decide the next move and change the channel. */
export default function Spiralling() {
  usePageMeta({ title: "I'm spiralling", description: 'When thoughts are spiralling: catch the thought on repeat, check it against the facts, and decide one next move.' });
  return (
    <GuidedStepsMoment
      momentId="spiralling" route="/moments/spiralling" resumeTitle="I'm spiralling" toolType="spiralling_check"
      headingPlain="When your thoughts" headingEmphasis="are spiralling"
      subtitle="You can step out of the loop by giving the thought a clear next move."
      howItWorks="Catching the exact thought, checking it against what you know and deciding what to do with it breaks the loop more reliably than trying not to think it."
      steps={[
        { icon: PenLine, label: 'What is the thought on repeat?', body: 'Write it in one sentence, exactly as it sounds in your head.', kind: 'write', field: 'thought', placeholder: 'The thought is…' },
        { icon: Scale, label: 'Can you solve this right now?', body: 'Pick the closest answer.', kind: 'choice', field: 'solvable', options: ['Yes, there is one thing I can do', 'Not now, it is out of my hands', 'I am not sure'] },
        { icon: ListChecks, label: 'Facts only', body: 'Name one thing you know for certain about this, and one thing your mind is guessing. Say them out loud if you can.' },
        { icon: Clock, label: 'Your next move', body: 'If there is an action, write it and when. If not, write the time tomorrow you will look at it again.', kind: 'write', field: 'next', placeholder: 'I will… at…' },
        { icon: Hand, label: 'Change the channel', body: 'Do something that needs your hands and eyes for ten minutes: tidy one surface, cook, or do a puzzle.', durationSeconds: 20 },
      ]}
      finishLabel="I have stepped out of it" doneText="The thought has a next move now, so it does not need to keep circling."
    />
  );
}
