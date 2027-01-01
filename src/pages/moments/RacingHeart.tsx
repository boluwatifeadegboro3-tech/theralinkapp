import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { Scale, Hand, Droplets, Footprints, Coffee, MessageSquareQuote, Stethoscope } from 'lucide-react';
import { GuidedStepsMoment, UrgentHelpLine } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** My heart is racing: work out the likely cause, act on it, sit supported, cool down and move gently, with clear medical signs. */
export default function RacingHeart() {
  usePageMeta({
    title: 'Heart racing',
    description: 'Practical steps when your heart is racing: work out what set it off, sit supported, cool down and move gently, plus clear signs of when to get urgent help.',
  });
  const { t } = useTranslation('moments');
  const say = useSay();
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
        {
          icon: Scale,
          label: 'What set it off?',
          body: 'It helps to know what you are dealing with.',
          kind: 'choice',
          field: 'trigger',
          options: ['Caffeine, exercise or not eating', 'Something stressful just happened', 'It came out of nowhere', 'I am not sure'],
          optionTags: ['For caffeine or an empty stomach', 'For stress', 'For a sudden start'],
          optionKeywords: [
            ['coffee', 'caffeine', 'energy drink', 'tea', 'cola', 'exercise', 'gym', 'run', 'workout', 'eaten', 'eat', 'hungry', 'food', 'skipped'],
            ['argument', 'boss', 'stress', 'news', 'fight', 'worried', 'work', 'exam', 'shock', 'scared', 'message', 'call'],
            ['nowhere', 'sudden', 'random', 'no reason', 'woke', 'out of the blue'],
          ],
        },
        { icon: Coffee, label: 'Give your body a hand', body: 'Drink a glass of water. Eat something small if you have not eaten. No more caffeine today. Then sit down.', onlyFor: [0], doneLabel: 'Done', waitForTap: true },
        { icon: MessageSquareQuote, label: 'This is your stress response', body: 'Say it out loud: "My body is reacting to stress. It can settle."', onlyFor: [1], doneLabel: 'I said it', waitForTap: true },
        { icon: Stethoscope, label: 'Know when to get checked', body: `${t('racing_heart.safety')} ${say("Call a doctor today if this is new for you, keeps coming back, or hasn't settled after 15 minutes of rest.")}`, onlyFor: [2, 3], notAPlan: true, doneLabel: 'Okay', waitForTap: true },
        { icon: Hand, label: t('racing_heart.step1Label'), body: t('racing_heart.step1Body'), durationSeconds: 15 },
        { icon: Droplets, label: 'Cool down', body: 'Hold something cool to your wrists or the back of your neck, or splash your face with cool water. Avoid ice or very cold water.', durationSeconds: 20 },
        { icon: Footprints, label: 'Move gently', body: 'Shake out your arms, then walk slowly around the room for a minute. Gentle movement helps your body use up the adrenaline.', durationSeconds: 20 },
      ]}
      finishLabel="Finish"
      doneText={t('racing_heart.done')}
    />
  );
}
