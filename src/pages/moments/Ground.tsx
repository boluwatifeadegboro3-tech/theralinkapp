import { ArrowRight, Clock, Coffee, Compass, Ear, Eye, Hand, MapPin, PenLine, ShieldCheck } from 'lucide-react';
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
        {
          icon: Compass, label: 'What are you coming back from?', body: 'Pick any that fit.', kind: 'choice', field: 'from',
          options: ['Panic', 'A memory', 'An argument', 'Spinning thoughts'],
          optionTags: ['For panic', 'For a memory', 'For an argument', 'For spinning thoughts'],
          optionKeywords: [['panic', 'heart', 'breath', 'shaking', 'attack'], ['memory', 'flashback', 'remember', 'past', 'nightmare'], ['argument', 'fight', 'row', 'shouted', 'shouting'], ['thoughts', 'spinning', 'racing', 'overthinking', 'loop', 'worry']],
        },
        { icon: Eye, label: 'Five things you can see', body: 'Name them out loud if you can.' },
        { icon: Hand, label: 'Four things you can touch', body: 'Feel each one: texture, temperature, weight.' },
        { icon: Ear, label: 'Three things you can hear', body: 'Near sounds first, then far ones.' },
        { icon: Coffee, label: 'Two things you can smell, one you can taste', body: 'Or remember a smell. A sip of water works.' },
        { icon: ShieldCheck, label: 'It passed', body: 'Panic rises, peaks and passes, usually within minutes. You just got through it. If it comes back, you know what to do.', onlyFor: [0], doneLabel: 'Okay', waitForTap: true },
        { icon: MapPin, label: 'That was then', body: 'Say out loud where you are, what day it is, and "I am safe now."', onlyFor: [1], doneLabel: 'I said it', waitForTap: true },
        { icon: Clock, label: 'Before you go back to it', body: 'Wait thirty minutes before you reply or go back in. Things said now tend to make it worse.', onlyFor: [2], doneLabel: 'Okay', waitForTap: true },
        { icon: PenLine, label: 'Park the thought', body: 'Write it in a few words. It will be here later if you need it.', kind: 'write', field: 'parked', placeholder: 'The thought is…', onlyFor: [3] },
        { icon: ArrowRight, label: 'What is one thing you will do next?', body: 'Something small and concrete for the next ten minutes.', kind: 'write', field: 'next_action', placeholder: 'Next, I will…' },
      ]}
      finishLabel="Finish" doneText="You are back in the present."
    />
  );
}
