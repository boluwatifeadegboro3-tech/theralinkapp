import { Bed, CloudRain, MessageCircle, PenLine, Sunset, Timer } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Low mood lifts after small actions, not before: name it, then do one small real thing. */
export default function Low() {
  usePageMeta({ title: 'Feeling low', description: 'For low days: name what is weighing on you, do one ten-minute thing, and plan one thing to look forward to.' });
  return (
    <GuidedStepsMoment
      momentId="low" route="/moments/low" resumeTitle="Feeling low" toolType="moment_low"
      headingPlain="Feeling" headingEmphasis="low"
      subtitle="Small actions often lift mood before motivation arrives."
      howItWorks="Name what is weighing on you, do one small thing, then plan something to look forward to."
      steps={[
        {
          icon: CloudRain, label: 'What kind of low is it?', body: 'Pick any that fit. There is no wrong answer.', kind: 'choice', field: 'kind',
          options: ['Worn out', 'Flat, nothing feels worth it', 'Sad about something', 'Not sure'],
          optionTags: ['For worn out', 'For flat', 'For sad', 'For not sure'],
          optionKeywords: [['tired', 'exhausted', 'worn', 'drained', 'no energy', 'burnt out', 'burned out'], ['flat', 'empty', 'pointless', 'nothing', 'unmotivated', 'bored', 'grey'], ['sad', 'upset', 'lost', 'miss', 'hurt', 'crying', 'disappointed'], ['not sure', "don't know", 'no idea']],
        },
        { icon: Bed, label: 'Rest on purpose', body: 'Lie down or sit somewhere comfortable for ten minutes. Rest is the task, not a reward.', onlyFor: [0], doneLabel: 'Done', waitForTap: true },
        { icon: PenLine, label: 'What is sitting on you today?', body: 'A few words is enough. Name it as plainly as you can.', kind: 'write', field: 'weight', placeholder: 'Today it is…', forOption: [2, 3] },
        { icon: MessageCircle, label: 'Let one person know', body: 'Send one person: "Having a sad day." You do not have to explain more.', onlyFor: [2], doneLabel: 'Done', waitForTap: true },
        { icon: Timer, label: 'Pick one ten-minute thing', body: 'Choose one, do it now, then come back. It does not have to feel good yet.', kind: 'choice', field: 'action', options: ['Shower or change clothes', 'Eat or drink something', 'Step outside for ten minutes', 'Message someone', 'Clear one small surface'], forOption: [1] },
        { icon: Sunset, label: 'One thing to look forward to tonight?', body: 'Something small and real: a show, a call, a meal, an early night.', kind: 'write', field: 'look_forward', placeholder: 'Tonight I will…' },
      ]}
      finishLabel="I did one thing" doneText="You did one real thing for yourself today."
    />
  );
}
