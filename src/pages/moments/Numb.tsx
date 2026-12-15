import { Clock, Snowflake, Heart, ArrowRight } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Numbness eases with strong sensation and small contact with what still matters. */
export default function Numb() {
  usePageMeta({ title: 'Feeling numb', description: 'For numb moments: wake up your senses, name one thing you still care about, and do one small thing linked to it.' });
  return (
    <GuidedStepsMoment
      momentId="numb" route="/moments/numb" resumeTitle="Feeling numb" toolType="numb_write"
      headingPlain="Feeling" headingEmphasis="numb"
      subtitle="You do not have to force a feeling."
      howItWorks="A strong sensation and a small act linked to what you care about can help you reconnect."
      steps={[
        { icon: Clock, label: 'When did the numbness start?', body: 'Pick the closest.', kind: 'choice', field: 'started', options: ['After something hard', 'Slowly, over weeks', 'Today, out of nowhere', 'Not sure'] },
        { icon: Snowflake, label: 'Wake up your senses', body: 'Pick one for thirty seconds: hold something cold, taste something strong like mint or lemon, or stamp your feet and shake out your hands.', durationSeconds: 30 },
        { icon: Heart, label: 'One thing you still care about, even a little?', body: 'A person, a pet, a show, a place. It does not need to feel strong.', kind: 'write', field: 'care', placeholder: 'I still care about…' },
        { icon: ArrowRight, label: 'One small thing linked to it, in the next ten minutes', body: 'Send a photo, step outside, put the song on. Write what you will do.', kind: 'write', field: 'small_act', placeholder: 'In the next ten minutes I will…' },
      ]}
      finishLabel="Finish" doneText="No need to force a feeling. If numbness lasts for weeks, talk to your doctor or therapist."
    />
  );
}
