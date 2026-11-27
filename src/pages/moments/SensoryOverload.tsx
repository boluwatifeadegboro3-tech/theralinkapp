import { useTranslation } from 'react-i18next';
import { VolumeX, DoorOpen, EyeOff, Wind } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Too much noise or light — lower the input first, then settle the body. */
export default function SensoryOverload() {
  usePageMeta({
    title: 'Too much noise or light',
    description:
      'For when everything is too loud or too bright: lower the sound and light, find a quieter spot, rest your eyes and let your body settle.',
  });
  const { t } = useTranslation('moments');
  return (
    <GuidedStepsMoment
      momentId="sensory_overload"
      route="/moments/sensory-overload"
      resumeTitle="Too much noise or light"
      headingPlain={t('sensory_overload.headingPlain')}
      headingEmphasis={t('sensory_overload.headingEmphasis')}
      subtitle={t('sensory_overload.subtitle')}
      howItWorks={t('sensory_overload.howItWorks')}
      steps={[
        { icon: VolumeX, label: t('sensory_overload.step1Label'), body: t('sensory_overload.step1Body'), durationSeconds: 30 },
        { icon: DoorOpen, label: t('sensory_overload.step2Label'), body: t('sensory_overload.step2Body'), durationSeconds: 30 },
        { icon: EyeOff, label: t('sensory_overload.step3Label'), body: t('sensory_overload.step3Body'), durationSeconds: 20 },
        { icon: Wind, label: t('sensory_overload.step4Label'), body: t('sensory_overload.step4Body'), kind: 'breath' },
      ]}
      finishLabel={t('sensory_overload.finish')}
      doneText={t('sensory_overload.done')}
    />
  );
}
