import { Scale, Sun, CloudRain, ListChecks, PenLine } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Worst, best, most likely: shrink a catastrophic thought by weighing all three outcomes and planning for the likely one. */
export function WorstBestLikelyMoment() {
  usePageMeta({ title: 'Worst, best, most likely', description: 'When your mind jumps to the worst: write the worst case, the best case and the most likely outcome, then one thing that would help you cope.' });
  return (
    <GuidedStepsMoment
      momentId="worst-best-likely"
      route="/moments/worst-best-likely"
      resumeTitle="Worst, best, most likely"
      toolType="worst_best_likely"
      headingPlain="Worst, best,"
      headingEmphasis="most likely"
      subtitle="When your mind races to the worst outcome, look at the whole range, then plan for what is most likely."
      howItWorks="Anxious minds tend to treat the worst case as the only case. Writing the best case and the most likely case next to it can make the picture fairer, and a small plan helps you feel able to cope."
      steps={[
        { icon: CloudRain, label: 'The worst case', body: 'What is the worst thing your mind says could happen? Write it plainly.', kind: 'write', field: 'worst', placeholder: 'The worst that could happen is…' },
        { icon: Sun, label: 'The best case', body: 'Now the best possible outcome. It can feel silly; write it anyway.', kind: 'write', field: 'best', placeholder: 'The best that could happen is…' },
        { icon: Scale, label: 'The most likely', body: 'Somewhere between the two, what will most likely happen? Think about what usually happens in situations like this.', kind: 'write', field: 'likely', placeholder: 'Most likely…' },
        { icon: ListChecks, label: 'How I would cope', body: 'If the most likely thing happens, what is one thing you could do, or one person you could turn to?', kind: 'write', field: 'cope', placeholder: 'I could…' },
        { icon: PenLine, label: 'Notice the difference', body: 'Read your three outcomes. Notice how much space there is between the worst case and the most likely one.' },
      ]}
      finishLabel="I can see it more clearly"
      doneText="Your worry was heard, and you have a plan for what is most likely. You can come back to this when the worry returns."
    />
  );
}
