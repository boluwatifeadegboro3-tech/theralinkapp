import { useTranslation } from 'react-i18next';
import { Hand, Wind, Feather, Activity } from 'lucide-react';
import { GuidedStepsMoment, UrgentHelpLine } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** My heart is racing — slow the body down with long out-breaths. */
export default function RacingHeart() {
  usePageMeta({
    title: 'Heart racing',
    description:
      'Four short steps, about two minutes, to slow a racing heart with longer out-breaths, plus clear signs of when to call emergency services.',
  });
  const { t } = useTranslation('moments');
  return (
    <GuidedStepsMoment
      momentId="racing_heart"
      route="/moments/racing-heart"
      resumeTitle="Heart racing"
      headingPlain={t('racing_heart.headingPlain')}
      headingEmphasis={t('racing_heart.headingEmphasis')}
      subtitle={t('racing_heart.subtitle')}
      howItWorks={t('racing_heart.howItWorks')}
      safetyNote={<UrgentHelpLine text={t('racing_heart.safety')} linkLabel={t('racing_heart.safetyLink')} />}
      steps={[
        { icon: Hand, label: t('racing_heart.step1Label'), body: t('racing_heart.step1Body'), durationSeconds: 15 },
        { icon: Wind, label: t('racing_heart.step2Label'), body: t('racing_heart.step2Body'), kind: 'breath' },
        { icon: Feather, label: t('racing_heart.step3Label'), body: t('racing_heart.step3Body'), durationSeconds: 20 },
        { icon: Activity, label: t('racing_heart.step4Label'), body: t('racing_heart.step4Body') },
      ]}
      finishLabel={t('racing_heart.finish')}
      doneText={t('racing_heart.done')}
    />
  );
}
