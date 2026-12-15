import { useTranslation } from 'react-i18next';
import { Activity, Droplets, Eye, MessageSquare, Hand } from 'lucide-react';
import { GuidedStepsMoment, UrgentHelpLine } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Panic: name what the body is doing, then cold water, orientation, the facts and physical discharge. No breath counting. */
export default function Panicky() {
  usePageMeta({ title: 'Body feels panicky', description: 'Practical steps for a panic wave: cool water, naming what is around you, the facts about adrenaline and moving the energy out, with clear urgent-help signs.' });
  const { t } = useTranslation('moments');
  return (
    <GuidedStepsMoment
      momentId="panicky" route="/moments/panicky" resumeTitle="Body feels panicky"
      headingPlain={t('panicky.headingPlain')} headingEmphasis={t('panicky.headingEmphasis')}
      subtitle={t('panicky.subtitle')} howItWorks={t('panicky.howItWorks')}
      safetyNote={<UrgentHelpLine text={t('racing_heart.safety')} linkLabel={t('racing_heart.safetyLink')} />}
      steps={[
        { icon: Activity, label: 'What is your body doing?', body: 'Pick the strongest feeling right now. Naming it takes away some of its power.', kind: 'choice', field: 'sensation', options: ['My heart is pounding', 'I cannot get enough air', 'I feel dizzy or unreal', 'I feel something terrible will happen'] },
        { icon: Droplets, label: 'Cool water, if it helps', body: 'Run cool water over your hands or hold a cool cloth to your face or wrists. Avoid ice or very cold water.', durationSeconds: 20 },
        { icon: Eye, label: 'Name what is around you', body: 'Out loud if you can: five things you can see, four you can hear, three you can touch.', durationSeconds: 25 },
        { icon: MessageSquare, label: 'Tell yourself the facts', body: 'Say: "This is adrenaline. It peaks within a few minutes and then fades. I have got through this before."' },
        { icon: Hand, label: 'Move the energy out', body: 'Press your palms hard together for ten seconds, then let go. Or walk at a steady pace for a minute.', durationSeconds: 20 },
      ]}
      finishLabel={t('panicky.waveIsPassing')} doneText={t('panicky.done')}
    />
  );
}
