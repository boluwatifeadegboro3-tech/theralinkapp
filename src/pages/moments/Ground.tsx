import { Compass, Eye, Hand, Ear, Coffee, ArrowRight } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** 5-4-3-2-1 grounding, opened with what you are coming back from and closed with a next action. */
export default function Ground() {
  usePageMeta({ title: 'Grounding', description: 'Come back to the present with your five senses, then choose one thing to do next.' });
  return (
    <GuidedStepsMoment
      momentId="ground" route="/moments/ground" resumeTitle="Grounding" toolType="moment_ground_complete"
      headingPlain="Come back to" headingEmphasis="now"
      subtitle="Use your senses to get back to the present."
      howItWorks="Name things you can see, touch, hear, smell and taste, then choose your next step."
      steps={[
        { icon: Compass, label: 'What are you coming back from?', body: 'Pick the closest.', kind: 'choice', field: 'from', options: ['Panic', 'A memory', 'An argument', 'Spinning thoughts'] },
        { icon: Eye, label: 'Five things you can see', body: 'Name them out loud if you can.' },
        { icon: Hand, label: 'Four things you can touch', body: 'Feel each one: texture, temperature, weight.' },
        { icon: Ear, label: 'Three things you can hear', body: 'Near sounds first, then far ones.' },
        { icon: Coffee, label: 'Two things you can smell, one you can taste', body: 'Or remember a smell. A sip of water works.' },
        { icon: ArrowRight, label: 'What is one thing you will do next?', body: 'Something small and concrete for the next ten minutes.', kind: 'write', field: 'next_action', placeholder: 'Next, I will…' },
      ]}
      finishLabel="Finish" doneText="You are back in the present."
    />
  );
}
