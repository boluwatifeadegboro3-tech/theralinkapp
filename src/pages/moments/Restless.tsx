import { useTranslation } from 'react-i18next';
import { BrickWall, Compass, Footprints, Hand, Hourglass, ListChecks } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** I can't sit still — give restless energy somewhere to go, then one next step. */
export default function Restless() {
  usePageMeta({
    title: "Can't sit still",
    description:
      'Give restless energy somewhere to go: shake out your arms, press into a wall, walk slowly on purpose, then choose one small next step.',
  });
  const { t } = useTranslation('moments');
  return (
    <GuidedStepsMoment
      momentId="restless"
      route="/moments/restless"
      resumeTitle="Can't sit still"
      toolType="restless_next_step"
      headingPlain={t('restless.headingPlain')}
      headingEmphasis={t('restless.headingEmphasis')}
      subtitle={t('restless.subtitle')}
      howItWorks={t('restless.howItWorks')}
      steps={[
        {
          icon: Compass, label: 'What is the restlessness about?', body: 'Pick any that fit.', kind: 'choice', field: 'about',
          options: ['Too much energy in my body', 'Waiting for something', 'Something I am putting off', 'Not sure'],
          optionTags: ['For energy in your body', 'For waiting', 'For putting something off', 'For not sure'],
          optionKeywords: [['energy', 'body', 'fidget', 'jittery', 'wired', 'caffeine', 'legs'], ['waiting', 'wait', 'results', 'reply', 'news', 'hear back'], ['putting off', 'avoid', 'procrastinat', 'should be', 'task', 'work', 'study'], ['not sure', 'no idea', "don't know"]],
        },
        { icon: Hand, label: t('restless.step1Label'), body: t('restless.step1Body'), durationSeconds: 20 },
        { icon: BrickWall, label: t('restless.step2Label'), body: t('restless.step2Body'), forOption: [0, 3], durationSeconds: 40 },
        { icon: Footprints, label: t('restless.step3Label'), body: t('restless.step3Body'), forOption: [0, 3], durationSeconds: 30 },
        { icon: Hourglass, label: 'While you wait', body: 'Checking again will not make it come sooner. Pick a time to check, and one thing to do until then.', kind: 'write', field: 'wait_plan', placeholder: 'I will check at… Until then I will…', onlyFor: [1] },
        { icon: ListChecks, label: 'The thing you are putting off', body: 'Write the smallest first move on it. Do it for two minutes, then you can stop.', kind: 'write', field: 'first_move', placeholder: 'For two minutes I will…', onlyFor: [2] },
        { icon: ListChecks, label: t('restless.step4Label'), body: t('restless.step4Body'), kind: 'write', field: 'next_step', placeholder: t('restless.step4Placeholder'), onlyFor: [0, 3] },
      ]}
      finishLabel={t('restless.finish')}
      doneText={t('restless.done')}
    />
  );
}
