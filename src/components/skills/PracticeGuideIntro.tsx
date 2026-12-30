import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { mainButton, quietButton } from '@/components/layout/StepParts';
import type { PracticeGuide } from '@/config/practiceGuides';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';

/** First page of a daily practice that has a guide: three steps, then the rest folded away. */
export function PracticeGuideIntro({ guide, onStart, onPlan, onDone }: {
  guide: PracticeGuide; onStart: () => void;
  /** Saves "I'll do it today"; true once we have a time to ask about it. */
  onPlan?: () => Promise<boolean>; onDone: () => void;
}) {
  const say = useSay();
  const { read } = useReading();
  const [planned, setPlanned] = useState(false);
  const [saving, setSaving] = useState(false);
  const folds = [[say('Why it helps'), guide.why], [say("If it isn't working"), guide.stuck], [say('When to skip this'), guide.skip]];
  return (
    <div>
      <ol className="mt-4 space-y-4">
        {guide.steps.map((s, i) => (
          <li key={s} className="flex gap-3.5">
            <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-sage text-[14px] font-semibold text-forest dark:text-foreground">{i + 1}</span>
            <span className="min-w-0 pt-0.5 text-[16.5px] leading-[1.5] text-foreground">{read(s)}</span>
          </li>
        ))}
      </ol>
      <div className="mt-6 divide-y divide-card-border border-y border-card-border">
        {folds.map(([label, text]) => (
          <details key={label} className="group">
            <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 text-[16px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              {label}<ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="pb-4 text-[15.5px] leading-relaxed text-muted-foreground">{read(text)}</p>
          </details>
        ))}
      </div>
      <div className="mt-6 grid gap-2.5">
        {planned && <p role="status" className="rounded-[18px] bg-sage-pale px-4 py-3.5 text-[15.5px] leading-snug text-foreground">{say('Good. We will ask you tomorrow how it went.')}</p>}
        {guide.later && onPlan ? (
          <>
            {!planned && <button type="button" disabled={saving} onClick={async () => { setSaving(true); setPlanned(await onPlan()); setSaving(false); }} className={mainButton}>{say('Do it today')}</button>}
            <button type="button" onClick={onDone} className={quietButton}>{say('I have done it')}</button>
          </>
        ) : <button type="button" onClick={onStart} className={mainButton}>{say('Do it now')}</button>}
      </div>
      <p className="mt-4 text-[13.5px] leading-snug text-muted-foreground">{read(`Based on: ${guide.basis}.`)}</p>
    </div>
  );
}
