import { useTranslation } from 'react-i18next';
import { MessageSquareText, Scale, HeartHandshake, Award } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** I'm doubting myself — write the doubt, check it, answer it kindly. */
export default function SelfDoubt() {
  usePageMeta({
    title: 'Doubting myself',
    description:
      'Work through self-doubt: write the thought down, check whether it is a fact or a feeling, then answer it the way you would answer a friend.',
  });
  const { t } = useTranslation('moments');
  return (
    <GuidedStepsMoment
      momentId="self_doubt"
      route="/moments/self-doubt"
      resumeTitle="Doubting myself"
      toolType="self_doubt_reframe"
      headingPlain={t('self_doubt.headingPlain')}
      headingEmphasis={t('self_doubt.headingEmphasis')}
      subtitle={t('self_doubt.subtitle')}
      howItWorks={t('self_doubt.howItWorks')}
      steps={[
        { icon: MessageSquareText, label: t('self_doubt.step1Label'), body: t('self_doubt.step1Body'), kind: 'write', field: 'doubt', placeholder: t('self_doubt.step1Placeholder') },
        { icon: Scale, label: t('self_doubt.step2Label'), body: t('self_doubt.step2Body') },
        { icon: HeartHandshake, label: t('self_doubt.step3Label'), body: t('self_doubt.step3Body'), kind: 'write', field: 'kinder_view', placeholder: t('self_doubt.step3Placeholder') },
        { icon: Award, label: t('self_doubt.step4Label'), body: t('self_doubt.step4Body'), kind: 'write', field: 'evidence', placeholder: t('self_doubt.step4Placeholder') },
      ]}
      finishLabel={t('self_doubt.finish')}
      doneText={t('self_doubt.done')}
    />
  );
}
