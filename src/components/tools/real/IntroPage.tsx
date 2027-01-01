import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { mainButton, StepActions, stepLabel } from '@/components/layout/StepParts';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';
import { useToolFrame } from '../toolFrame';
import { StepScreen } from './Parts';

interface Shown { label: string; text: string }

/** Someone else's answers, numbered in the order the exercise asks. */
function Answers({ rows, from }: { rows: Shown[]; from: number }) {
  const { read } = useReading();
  return (
    <ol className="mt-4 space-y-5">
      {rows.map((r, i) => (
        <li key={i} className="flex gap-3.5">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-pale text-[14px] font-semibold text-forest dark:text-foreground" aria-hidden="true">{from + i}</span>
          <div className="min-w-0 flex-1">
            <p className="text-[15.5px] leading-snug text-muted-foreground">{read(r.label)}</p>
            <p className="mt-1.5 whitespace-pre-line break-words rounded-[18px] border border-card-border bg-card px-4 py-3 text-[17px] leading-[1.45] text-foreground">{read(r.text)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * The first page of an exercise, under its photo: when to use it, why it
 * helps, somebody's example, and Begin, in one column.
 */
export function IntroPage({ why, scene, careful, basis, example, afterwards = [], onBegin, begin, children, unsaved = false }: {
  why: string; scene?: string; careful?: string; basis: string; example: Shown[]; afterwards?: Shown[];
  onBegin: () => void; begin?: string; children?: React.ReactNode; unsaved?: boolean;
}) {
  const say = useSay();
  const { read } = useReading();
  const [example_, showExample] = useState(false);
  const { whenToUse } = useToolFrame(example_ ? 'steps' : 'intro', unsaved);
  const go = (label: string) => <button type="button" onClick={onBegin} className={mainButton}>{label}</button>;
  if (example_) {
    return (
      <StepScreen onBack={() => showExample(false)} title={say('An example')}>
        {scene && <p className="mt-3 text-[18px] leading-[1.55] text-foreground">{read(scene)}</p>}
        <div className="mt-3"><Answers rows={example} from={1} /></div>
        {afterwards.length > 0 && (
          <>
            <h2 className="mt-8 font-display text-[22px] leading-tight text-foreground">{say('How it went')}</h2>
            <Answers rows={afterwards} from={example.length + 1} />
          </>
        )}
        <StepActions>{go(say('Now you'))}</StepActions>
      </StepScreen>
    );
  }
  const parts = [
    whenToUse && { label: say('When to use it'), text: whenToUse },
    { label: say('Why it helps'), text: read(why) },
    careful && { label: say('Before you start'), text: read(careful) },
  ].filter((p): p is Shown => Boolean(p));
  return (
    <div>
      {children}
      <div className="grid items-start gap-5 md:grid-cols-2 md:gap-6">
        <dl className="divide-y divide-card-border rounded-[24px] border border-card-border bg-card px-5 md:px-6">
          {parts.map((p) => (
            <div key={p.label} className="py-4">
              <dt className={stepLabel}>{p.label}</dt>
              <dd className="mt-1 text-[16.5px] leading-[1.55] text-foreground">{p.text}</dd>
            </div>
          ))}
        </dl>
        <div>
          {example.length > 0 && (
            <button type="button" onClick={() => showExample(true)} className="w-full rounded-[24px] bg-sage-pale/60 px-5 py-4 text-start transition-colors hover:bg-sage-pale focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:px-6">
              <span className={stepLabel}>{say('An example')}</span>
              {scene && <span className="mt-1 block text-[16.5px] leading-[1.55] text-foreground">{read(scene)}</span>}
              <span className="mt-3 flex items-center gap-2 text-[15.5px] font-semibold text-forest dark:text-foreground">{say('See what they wrote')}<ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" /></span>
            </button>
          )}
          <div className="mt-5">{go(begin ?? say('Begin'))}</div>
        </div>
      </div>
      <p className="mt-5 text-[13.5px] leading-snug text-muted-foreground">{read(`Based on: ${basis}`)}</p>
    </div>
  );
}
