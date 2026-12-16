import { Anchor, CloudFog, Droplets, Footprints, MapPin } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Feeling unreal or far away: plain facts and a strong sensation bring you back to now. */
export default function FarAway() {
  usePageMeta({ title: 'Feeling far away', description: 'For feeling unreal or far away: name where you are and when, use a strong sensation, and keep one true sentence about now.' });
  return (
    <GuidedStepsMoment
      momentId="faraway" route="/moments/faraway" resumeTitle="Feeling far away" toolType="faraway_anchors"
      headingPlain="Feeling" headingEmphasis="far away"
      subtitle="Plain facts and strong sensations help you come back."
      howItWorks="Name where and when you are, use a strong sensation, then keep one true sentence about now."
      steps={[
        {
          icon: CloudFog, label: 'What is happening right now?', body: 'Pick any that fit.', kind: 'choice', field: 'what',
          options: ['Things feel unreal', 'I feel outside my body', 'Time is jumping', 'Everything is foggy'],
          optionTags: ['For things feeling unreal', 'For outside your body', 'For time jumping', 'For fog'],
          optionKeywords: [['unreal', 'dream', 'fake', 'not real', 'glass'], ['outside', 'body', 'watching myself', 'floating', 'detached'], ['time', 'jumping', 'lost time', 'missing time', 'blank'], ['fog', 'foggy', 'blurry', 'hazy', 'cotton', 'heavy head']],
        },
        { icon: Droplets, label: 'Use a strong sensation', body: 'Run cold water over your hands, press your feet hard into the floor, or hold something cold. Notice the feeling for thirty seconds.', forOption: [0, 1], durationSeconds: 30 },
        { icon: MapPin, label: 'Where are you, and what is the date and time?', body: 'Look around and check your phone. Write the plain facts.', kind: 'write', field: 'where', placeholder: 'I am in… It is…', forOption: [2] },
        { icon: Footprints, label: 'Move and drink', body: 'Stand up, drink some water and walk to a window or door. Moving helps clear the fog.', onlyFor: [3], doneLabel: 'Done', waitForTap: true },
        { icon: Anchor, label: 'One true sentence about right now', body: 'Something you know is true in this moment.', kind: 'write', field: 'true_now', placeholder: 'I am here. It is…' },
      ]}
      finishLabel="Finish" doneText="You are here. If this happens often, tell a doctor or your therapist."
    />
  );
}
