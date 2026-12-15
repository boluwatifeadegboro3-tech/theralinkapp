import { Moon, PenLine, ListChecks, Lamp, Clock } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Cannot sleep: find what is keeping you awake, empty your head onto the page, close the list and set up the room. */
export default function CantSleep() {
  usePageMeta({ title: 'I can\'t sleep', description: 'When you cannot sleep: find what is keeping you awake, empty your head onto the page, and set the room up for rest.' });
  return (
    <GuidedStepsMoment
      momentId="cant_sleep" route="/moments/cant-sleep" resumeTitle="I can't sleep" toolType="cant_sleep_write"
      headingPlain="When you" headingEmphasis="can't sleep"
      subtitle="You do not have to force sleep. You only need to make it easier to come."
      howItWorks="Writing thoughts down and giving them a time tomorrow tells your mind they are held, and a calm, dim room helps your body follow."
      steps={[
        { icon: Moon, label: 'What is keeping you awake?', body: 'Pick the closest.', kind: 'choice', field: 'reason', options: ['My mind will not switch off', 'Worry about tomorrow', 'My body feels restless', 'I just cannot drop off'] },
        { icon: PenLine, label: 'Empty your head onto the page', body: 'Write everything on your mind as a list. You do not need to solve any of it tonight.', kind: 'write', field: 'dump', placeholder: 'On my mind…' },
        { icon: ListChecks, label: 'Close the list', body: 'For each item, think "tomorrow" or a time you will deal with it. Then turn your screen face down. It is held now.' },
        { icon: Lamp, label: 'Make the room sleep-friendly', body: 'Dim the light, make the room a little cooler, and put your phone out of reach.' },
        { icon: Clock, label: 'If you are still awake', body: 'If you are still awake after about twenty minutes, get up and do something calm in low light, like reading something dull, until you feel sleepy. Then go back to bed.' },
      ]}
      finishLabel="I am ready to rest" doneText="Sleep comes more easily when you stop chasing it."
    />
  );
}
