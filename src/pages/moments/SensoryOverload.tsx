import { useTranslation } from 'react-i18next';
import { DoorOpen, EyeOff, Headphones, SunDim, Users } from 'lucide-react';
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
        {
          icon: EyeOff, label: 'What is too much right now?', body: 'Pick any that fit. It tells you what to turn down first.', kind: 'choice', field: 'source',
          options: ['The noise', 'The light', 'People or crowds', 'Everything at once'],
          optionTags: ['For the noise', 'For the light', 'For people or crowds', 'For everything at once'],
          optionKeywords: [
            ['noise', 'loud', 'sound', 'music', 'talking', 'traffic', 'alarm', 'shouting', 'buzz', 'ringing'],
            ['light', 'bright', 'screen', 'sun', 'glare', 'flashing', 'fluorescent'],
            ['people', 'crowd', 'busy', 'shop', 'party', 'office', 'train', 'bus', 'too many'],
            ['everything', 'all of it', 'too much', 'all at once'],
          ],
        },
        { icon: Headphones, label: 'Block the sound', body: 'Put on headphones or earplugs. No headphones? Cover your ears, or hum quietly so your own sound is the loudest.', onlyFor: [0], durationSeconds: 30 },
        { icon: SunDim, label: 'Cut the glare', body: 'Turn your screen down, turn away from windows and bright lights, or put on sunglasses or a cap.', onlyFor: [1], durationSeconds: 30 },
        { icon: EyeOff, label: t('sensory_overload.step3Label'), body: t('sensory_overload.step3Body'), onlyFor: [1], durationSeconds: 20 },
        { icon: Users, label: 'Make some space', body: 'Move to the edge of the room or a corner. You can say: "I need a minute, I will be right back."', onlyFor: [2], doneLabel: 'I did it', waitForTap: true },
        { icon: DoorOpen, label: t('sensory_overload.step2Label'), body: t('sensory_overload.step2Body'), onlyFor: [3], doneLabel: "I'm there", waitForTap: true },
        { icon: DoorOpen, label: 'Plan your reset', body: 'Choose what you will do in the next few minutes.', kind: 'choice', field: 'plan', options: ['Step out for ten minutes', 'Put on headphones and stay', 'Tell someone I need a break', 'Head home'] },
      ]}
      finishLabel={t('sensory_overload.finish')}
      doneText={t('sensory_overload.done')}
    />
  );
}
