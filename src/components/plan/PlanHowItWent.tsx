import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { useSay } from '@/i18n/plain';
import { PLAN_OUTCOMES, type PlanOutcome } from '@/lib/personalPlan';
import { cn } from '@/lib/utils';
import { mainButton, PlanActions, planHeading, planInput } from './PlanParts';

export function useOutcomeWords(): Record<PlanOutcome, string> {
  const say = useSay();
  return {
    easier: say('Easier than I feared'),
    expected: say('About as hard as I feared'),
    harder: say('Harder than I feared'),
    missed: say("I didn't get to it"),
  };
}

/** The dark green card with what comes next. */
export function NextCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="status" className="on-photo mt-6 rounded-[24px] bg-forest px-6 py-5 text-forest-foreground">
      <p className="text-[14.5px] text-forest-foreground/80">{label}</p>
      <p className="mt-1.5 break-words font-display text-[21px] leading-[1.3]">{children}</p>
    </div>
  );
}

/** How the day's step went. The answer shapes the next one, which shows here once saved. */
export function PlanHowItWent({ initial, note, question, answered, next, onSave, finish }: {
  initial: PlanOutcome | null; note: string;
  /** The written plan's own evening question; otherwise a plain one. */
  question: string;
  answered: boolean; next: ReactNode;
  onSave: (outcome: PlanOutcome, note: string) => Promise<boolean>;
  /** The button once saved. */
  finish: ReactNode;
}) {
  const say = useSay();
  const words = useOutcomeWords();
  const [outcome, setOutcome] = useState(initial);
  const [text, setText] = useState(note);
  const [saving, setSaving] = useState(false);
  const changed = !answered || outcome !== initial || text.trim() !== note.trim();
  const guard = useUnsavedChangesGuard(text.trim() !== note.trim());
  const nextRef = useRef<HTMLDivElement>(null);
  const was = useRef(answered);
  useEffect(() => {
    if (answered && !was.current) nextRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    was.current = answered;
  }, [answered]);
  return (
    <form
      className="flex flex-1 flex-col"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!outcome) return;
        setSaving(true);
        await onSave(outcome, text);
        setSaving(false);
      }}
    >
      <UnsavedChangesDialog guard={guard} whatIsLost={say('the answers you wrote')} />
      <h1 id="plan-how" className={planHeading}>{say('How did it go?')}</h1>
      <div role="radiogroup" aria-labelledby="plan-how" className="mt-4">
        {PLAN_OUTCOMES.map((o) => (
          <label key={o} className={cn('flex min-h-[56px] cursor-pointer items-center justify-between gap-4 border-b border-card-border py-3 text-[17px] leading-snug text-foreground', outcome === o && 'font-semibold text-forest dark:text-foreground')}>
            {words[o]}
            <input type="radio" name="plan-outcome" value={o} checked={outcome === o} onChange={() => setOutcome(o)} className="peer sr-only" />
            <span aria-hidden="true" className={cn('h-6 w-6 shrink-0 rounded-full border-[1.5px] peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2', outcome === o ? 'border-[7px] border-forest' : 'border-muted-foreground/60')} />
          </label>
        ))}
      </div>
      <label htmlFor="plan-note" className="mt-6 block text-[15.5px] leading-relaxed text-muted-foreground">{question}</label>
      <Textarea id="plan-note" value={text} rows={3} maxLength={2000} onChange={(e) => setText(e.target.value)} className={`${planInput} mt-2.5 min-h-[92px] leading-relaxed`} />
      <div ref={nextRef}>{!changed && next}</div>
      <PlanActions>
        {changed ? <button type="submit" disabled={!outcome || saving} className={mainButton}>{say('Save')}</button> : finish}
      </PlanActions>
    </form>
  );
}
