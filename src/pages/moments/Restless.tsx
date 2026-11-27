import { useTranslation } from 'react-i18next';
import { Hand, BrickWall, Footprints, ListChecks } from 'lucide-react';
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
        { icon: Hand, label: t('restless.step1Label'), body: t('restless.step1Body'), durationSeconds: 20 },
        { icon: BrickWall, label: t('restless.step2Label'), body: t('restless.step2Body'), durationSeconds: 40 },
        { icon: Footprints, label: t('restless.step3Label'), body: t('restless.step3Body'), durationSeconds: 30 },
        { icon: ListChecks, label: t('restless.step4Label'), body: t('restless.step4Body'), kind: 'write', field: 'next_step', placeholder: t('restless.step4Placeholder') },
      ]}
      finishLabel={t('restless.finish')}
      doneText={t('restless.done')}
    />
  );
}
