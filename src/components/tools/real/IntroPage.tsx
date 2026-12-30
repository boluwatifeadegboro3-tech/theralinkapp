import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { mainButton, StepActions, stepLabel } from '@/components/layout/StepParts';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';
import { useToolFrame } from '../toolFrame';
import { Lines, StepScreen } from './Parts';

/** The first page of an exercise, under its photo: why it helps, an example, and Begin. */
export function IntroPage({ why, careful, basis, example, onBegin, begin, children, unsaved = false }: {
  why: string; careful?: string; basis: string; example: { label: string; text: string }[];
  onBegin: () => void; begin?: string; children?: React.ReactNode; unsaved?: boolean;
}) {
  const say = useSay();
  const { read } = useReading();
  const [example_, showExample] = useState(false);
  useToolFrame(example_ ? 'steps' : 'intro', unsaved);
  const go = <button type="button" onClick={onBegin} className={mainButton}>{begin ?? say('Begin')}</button>;
  if (example_) {
    return (
      <StepScreen onBack={() => showExample(false)} title={say('An example')}>
        <Lines rows={example.map((e) => ({ label: read(e.label), text: read(e.text) }))} />
        <StepActions>{go}</StepActions>
      </StepScreen>
    );
  }
  return (
    <div className="mx-auto w-full max-w-2xl">
      {children}
      <h2 className={stepLabel}>{say('Why it helps')}</h2>
      <p className="mt-1.5 text-[17px] leading-[1.6] text-foreground">{read(why)}</p>
      <button type="button" onClick={() => showExample(true)} className="mt-5 flex min-h-[54px] w-full items-center justify-between border-y border-card-border text-left text-[16px] font-semibold text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground">
        {say('See an example')}
        <ChevronRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
      </button>
      {careful && <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{read(careful)}</p>}
      <div className="mt-7 grid md:max-w-md">{go}</div>
      <p className="mt-5 text-[13.5px] leading-snug text-muted-foreground">{read(`Based on: ${basis}`)}</p>
    </div>
  );
}
