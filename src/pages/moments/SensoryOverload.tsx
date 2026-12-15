import { useTranslation } from 'react-i18next';
import { VolumeX, DoorOpen, EyeOff } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Too much noise or light — name what is too much, lower it, then plan a reset. */
export default function SensoryOverload() {
  usePageMeta({
    title: 'Too much noise or light',
    description:
      'For when everything is too loud or too bright: lower the sound and light, find a quieter spot, rest your eyes and plan your reset.',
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
        { icon: EyeOff, label: 'What is too much right now?', body: 'Pick the strongest one. It tells you what to turn down first.', kind: 'choice', field: 'source', options: ['The noise', 'The light', 'People or crowds', 'Everything at once'] },
        { icon: VolumeX, label: t('sensory_overload.step1Label'), body: t('sensory_overload.step1Body'), durationSeconds: 30 },
        { icon: DoorOpen, label: t('sensory_overload.step2Label'), body: t('sensory_overload.step2Body'), durationSeconds: 30 },
        { icon: EyeOff, label: t('sensory_overload.step3Label'), body: t('sensory_overload.step3Body'), durationSeconds: 20 },
        { icon: DoorOpen, label: 'Plan your reset', body: 'Choose what you will do in the next few minutes.', kind: 'choice', field: 'plan', options: ['Step out for ten minutes', 'Put on headphones and stay', 'Tell someone I need a break', 'Head home'] },
      ]}
      finishLabel={t('sensory_overload.finish')}
      doneText={t('sensory_overload.done')}
    />
  );
}
