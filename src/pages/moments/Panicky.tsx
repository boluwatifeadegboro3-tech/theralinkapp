import { useTranslation } from 'react-i18next';
import { Droplets, Footprints, Wind } from 'lucide-react';
import { GuidedStepsMoment, UrgentHelpLine } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function Panicky() {
  usePageMeta({ title: 'Body feels panicky', description: 'Gentle physical support for panic: comfortable cool water, contact with the floor, and easy paced breathing, with clear urgent-help signs.' });
  const { t } = useTranslation('moments');
  return (
    <GuidedStepsMoment
      momentId="panicky" route="/moments/panicky" resumeTitle="Body feels panicky"
      headingPlain={t('panicky.headingPlain')} headingEmphasis={t('panicky.headingEmphasis')}
      subtitle={t('panicky.subtitle')} howItWorks={t('panicky.howItWorks')}
      safetyNote={<UrgentHelpLine text={t('racing_heart.safety')} linkLabel={t('racing_heart.safetyLink')} />}
      steps={[
        { icon: Droplets, label: t('panicky.anchor1Label'), body: t('panicky.anchor1Body'), durationSeconds: 20 },
        { icon: Footprints, label: t('panicky.anchor2Label'), body: t('panicky.anchor2Body'), durationSeconds: 20 },
        { icon: Wind, label: t('panicky.anchor3Label'), body: t('panicky.anchor3Body'), kind: 'breath', durationSeconds: 40 },
      ]}
      finishLabel={t('panicky.waveIsPassing')} doneText={t('panicky.done')}
    />
  );
}