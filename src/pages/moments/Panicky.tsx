import { useTranslation } from 'react-i18next';
import { Activity, Droplets, Eye, MessageSquare, Hand, Wind } from 'lucide-react';
import { GuidedStepsMoment, UrgentHelpLine } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/**
 * Panic: ask what is strongest (several answers, or their own words), then
 * start with what helps that most. Breathing appears only for someone who
 * can't get enough air, where the body itself is the problem.
 */
export default function Panicky() {
  usePageMeta({ title: 'Body feels panicky', description: 'Practical steps for a panic wave, starting with what is strongest for you: the facts about adrenaline, cool water, naming what is around you and moving the energy out, with clear urgent-help signs.' });
  const { t } = useTranslation('moments');
  return (
    <GuidedStepsMoment
      momentId="panicky" route="/moments/panicky" resumeTitle="Body feels panicky"
      headingPlain={t('panicky.headingPlain')} headingEmphasis={t('panicky.headingEmphasis')}
      subtitle={t('panicky.subtitle')} howItWorks={t('panicky.howItWorks')}
      safetyNote={<UrgentHelpLine text={t('racing_heart.safety')} linkLabel={t('racing_heart.safetyLink')} />}
      steps={[
        {
          icon: Activity, label: 'What’s strongest right now?', body: 'We’ll start with what helps that most.', kind: 'choice', field: 'sensation',
          options: ['My heart is pounding', "I can't get enough air", 'I feel dizzy or unreal', 'I feel something terrible will happen'],
          optionTags: ['For a pounding heart', 'For short breath', 'For feeling dizzy', 'For the fear'],
          optionKeywords: [
            ['heart', 'pulse', 'pounding', 'racing', 'palpitat', 'thump', 'chest'],
            ['breath', 'breathe', 'breathing', 'air', 'choking', 'suffocat', 'throat'],
            ['dizzy', 'faint', 'unreal', 'spinning', 'lightheaded', 'light headed', 'detached', 'tingl', 'shaky', 'shaking', 'numb'],
            ['die', 'dying', 'terrible', 'going mad', 'crazy', 'lose control', 'losing control', 'something bad', 'doom', 'scared', 'afraid', 'fear', 'terrified'],
          ],
        },
        { icon: Wind, label: 'Breathe out longer than in', body: 'In for four, out for six. No holding. Stop if you feel dizzy.', kind: 'breath', durationSeconds: 40, onlyFor: [1] },
        { icon: MessageSquare, label: 'Tell yourself the facts', body: 'Say it out loud if you can: "This is adrenaline. It peaks within a few minutes and then fades. I have got through this before."', forOption: [0, 3], doneLabel: 'I said it', waitForTap: true },
        { icon: Droplets, label: 'Cool water, if it helps', body: 'Run cool water over your hands or hold a cool cloth to your face or wrists. Avoid ice or very cold water.', durationSeconds: 20, forOption: [0] },
        { icon: Eye, label: 'Name what is around you', body: 'Sit down if you can. Then, out loud: five things you can see, four you can hear, three you can touch. Take your time.', forOption: [2], doneLabel: 'Done', waitForTap: true },
        { icon: Hand, label: 'Move the energy out', body: 'Press your palms hard together for ten seconds, then let go. Or walk at a steady pace for a minute.', durationSeconds: 20 },
      ]}
      finishLabel={t('panicky.waveIsPassing')} doneText={t('panicky.done')}
    />
  );
}
