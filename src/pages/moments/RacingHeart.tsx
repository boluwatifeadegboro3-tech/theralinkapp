import { useTranslation } from 'react-i18next';
import { Scale, Hand, Droplets, Footprints, Activity } from 'lucide-react';
import { GuidedStepsMoment, UrgentHelpLine } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** My heart is racing: work out the likely cause, sit supported, cool down and move gently, with clear medical signs. */
export default function RacingHeart() {
  usePageMeta({
    title: 'Heart racing',
    description: 'Practical steps when your heart is racing: work out what set it off, sit supported, cool down and move gently, plus clear signs of when to get urgent help.',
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
        { icon: Scale, label: 'What set it off?', body: 'Pick the closest. It helps you know what you are dealing with.', kind: 'choice', field: 'trigger', options: ['Caffeine, exercise or not eating', 'Something stressful just happened', 'It came out of nowhere', 'I am not sure'] },
        { icon: Hand, label: t('racing_heart.step1Label'), body: t('racing_heart.step1Body'), durationSeconds: 15 },
        { icon: Droplets, label: 'Cool down', body: 'Hold something cool to your wrists or the back of your neck, or splash your face with cool water. Avoid ice or very cold water.', durationSeconds: 20 },
        { icon: Footprints, label: 'Move gently', body: 'Shake out your arms, then walk slowly around the room for a minute. Gentle movement helps your body use up the adrenaline.', durationSeconds: 20 },
        { icon: Activity, label: t('racing_heart.step4Label'), body: t('racing_heart.step4Body') },
      ]}
      finishLabel={t('racing_heart.finish')}
      doneText={t('racing_heart.done')}
    />
  );
}
