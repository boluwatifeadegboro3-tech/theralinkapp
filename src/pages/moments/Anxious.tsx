import { PenLine, Scale, ListChecks, Clock, ArrowRight, LifeBuoy } from 'lucide-react';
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
        {
          icon: Scale, label: 'Can you do anything about it today?', body: 'Pick the closest answer.', kind: 'choice', field: 'control',
          options: ['Yes, there is something I can do', 'Not today, but later', 'It is out of my hands'],
          optionTags: ['For something you can do', 'For not today', 'For out of your hands'],
          optionKeywords: [
            ['can do', 'could', 'call', 'email', 'message', 'ask', 'fix', 'book', 'pay', 'send', 'prepare', 'today'],
            ['later', 'tomorrow', 'next week', 'not today', 'weekend', 'monday', 'when', 'after'],
            ['out of my hands', 'cannot', "can't", 'nothing i can', 'waiting', 'results', 'up to them', 'no control', 'other people'],
          ],
        },
        { icon: ListChecks, label: 'Fact or prediction?', body: 'Look at what you wrote. Which part has already happened, and which part is a guess about the future? The guess is the part to hold lightly.', forOption: [1, 2], doneLabel: 'Done', waitForTap: true },
        { icon: Clock, label: 'Your smallest step', body: 'Write the smallest thing you can do about it today, and when.', kind: 'write', field: 'step', placeholder: 'At… I will…', onlyFor: [0] },
        { icon: Clock, label: 'Give it a time', body: 'Pick when you will deal with it. Until then, it does not need your attention.', kind: 'write', field: 'when', placeholder: 'Tomorrow at…', onlyFor: [1] },
        { icon: LifeBuoy, label: 'If it did happen', body: 'What is one thing you would do to cope, or one person you would tell? You would not be on your own with it.', kind: 'write', field: 'cope', placeholder: 'I would…', onlyFor: [2] },
        { icon: ArrowRight, label: 'Back to the next thing', body: 'Choose the next ordinary task in front of you and give it your full attention for five minutes.', durationSeconds: 20 },
      ]}
      finishLabel="I have a plan for it" doneText="The worry has a place now, so it does not need all of your attention."
    />
  );
}
