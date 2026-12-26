import { useEffect, useState, type ReactNode } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { useSay } from '@/i18n/plain';
import type { PersonalStep } from '@/lib/personalPlan';
import { planHeading, planInput } from './PlanParts';

/** The reason for a step, with the person's own words picked out. */
function Why({ step }: { step: PersonalStep }) {
  const at = step.said ? step.why.indexOf(step.said) : -1;
  if (at < 0) return <>{step.why}</>;
  return (
    <>
      {step.why.slice(0, at)}
      <mark className="rounded-md bg-sage-pale box-decoration-clone px-1 py-0.5 text-forest dark:text-foreground">{step.said}</mark>
      {step.why.slice(at + step.said.length)}
    </>
  );
}

/** One step: what to do, why it is theirs, and how. */
export function PlanStepView({ label, step, written, onWrite, children }: {
  label: string; step: PersonalStep;
  /** What they wrote in the step's box, and saving it; without `onWrite` the box is shown as text. */
  written: string; onWrite?: (text: string) => Promise<boolean>;
  /** The buttons. Given what is typed, so a tap on "I tried it" saves it first. */
  children: (saveTyped: () => Promise<boolean>) => ReactNode;
}) {
  const say = useSay();
  const [text, setText] = useState(written);
  const dirty = !!onWrite && text.trim() !== written.trim();
  const guard = useUnsavedChangesGuard(dirty);
  const saveTyped = async () => !dirty || !onWrite || onWrite(text.trim());
  useEffect(() => { window.scrollTo?.({ top: 0 }); }, [step.title]);
  return (
    <div className="flex flex-1 flex-col">
      <UnsavedChangesDialog guard={guard} whatIsLost={say('the answers you wrote')} />
      <p className="text-[15px] text-muted-foreground">{label}</p>
      <h1 className={`${planHeading} mt-1.5`}>{step.title}</h1>
      <p className="mt-4 break-words text-[16.5px] leading-[1.6] text-foreground"><Why step={step} /></p>
      <ol className="mt-7 space-y-5">
        {step.lines.map((line, i) => (
          <li key={i} className="flex gap-3.5">
            <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-sage text-[14px] font-semibold text-forest dark:text-foreground">{i + 1}</span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p id={`plan-line-${i}`} className="break-words text-[16.5px] leading-[1.5] text-foreground">{line.text}</p>
              {line.write && (onWrite
                ? <Textarea aria-labelledby={`plan-line-${i}`} value={text} rows={2} maxLength={500} onChange={(e) => setText(e.target.value)} onBlur={() => void saveTyped()} className={`${planInput} mt-2.5 min-h-[60px]`} />
                : written && <p className="mt-2.5 whitespace-pre-wrap break-words rounded-[18px] bg-card px-4 py-3.5 text-[16px]">{written}</p>)}
            </div>
          </li>
        ))}
      </ol>
      {children(saveTyped)}
    </div>
  );
}
