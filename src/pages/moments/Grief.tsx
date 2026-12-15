import { Heart, Waves, PenLine, Sprout, MessageCircle } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Grief: name who or what is missed, let the wave be there, write to them, and keep the bond in a small way. */
export default function Grief() {
  usePageMeta({ title: 'Missing someone', description: 'For a wave of grief: name who or what you are missing, write to them privately, and choose one way to carry them with you.' });
  return (
    <GuidedStepsMoment
      momentId="grief" route="/moments/grief" resumeTitle="Missing someone" toolType="grief_letter"
      headingPlain="When you are" headingEmphasis="missing someone"
      subtitle="Grief comes in waves. You do not have to fix it, only get through this one."
      howItWorks="Naming the loss, saying what you need to say and finding a way to keep the bond can make a wave easier to carry."
      steps={[
        { icon: Heart, label: 'Who or what are you missing right now?', body: 'Pick the closest. All of these are real losses.', kind: 'choice', field: 'missing', options: ['Someone who has died', 'A relationship that ended', 'A pet', 'A life or a plan that changed'] },
        { icon: Waves, label: 'Let the wave be here', body: 'Say quietly: "This is a wave of missing them. It will ease." You do not have to push it away.', durationSeconds: 25 },
        { icon: PenLine, label: 'Write to them', body: 'Tell them one thing about today, or something you did not get to say. It stays private.', kind: 'write', field: 'letter', placeholder: 'I wanted to tell you…' },
        { icon: Sprout, label: 'A way to carry them', body: 'Choose one small thing this week that keeps the bond: their song, a recipe, a place they loved, or saying their name to someone.' },
        { icon: MessageCircle, label: 'Who you can talk to', body: 'Name one person you can talk to about them this week, and when.', kind: 'write', field: 'person', placeholder: 'I will talk to… on…' },
      ]}
      finishLabel="I will carry this gently" doneText="Missing them is a sign of how much they mattered."
    />
  );
}
