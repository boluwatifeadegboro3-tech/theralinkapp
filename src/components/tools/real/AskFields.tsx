import { useId, useState } from 'react';
import { Plus } from 'lucide-react';
import { format } from '@/lib/dateFormat';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { AskStep, RealExercise } from '@/config/realExercises';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';
import { chosenThings, dayFrom, localDay, type Picks } from '@/lib/realExercise';
import { stepInput } from '@/components/layout/StepParts';
import { chipClass } from './Parts';
import { keepsNothing } from '@/lib/privateExercises';
import { StuckIdeas } from '../StuckIdeas';

interface Props {
  ex: RealExercise; step: AskStep;
  /** The question is already the page's heading. */
  alone: boolean;
  text: string; onText: (text: string) => void;
  state: Picks; onState: (change: (s: Picks) => Picks) => void;
}

/** The next seven days as chips or options: Today, Tomorrow, then their names. */
export function useDayNames() {
  const say = useSay();
  return (now: Date) => Array.from({ length: 7 }, (_, i) => {
    const day = dayFrom(now, i);
    return { value: localDay(day), name: i === 0 ? say('Today') : i === 1 ? say('Tomorrow') : format(day, 'EEEE') };
  });
}

function OwnAnswers({ list, onChange, single }: { list: string[]; onChange: (list: string[]) => void; single: boolean }) {
  const say = useSay();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const add = () => {
    const t = text.trim();
    if (t) onChange(single ? [t] : [...list.filter((x) => x !== t), t]);
    setText('');
    setOpen(false);
  };
  return (
    <>
      {list.map((item) => (
        <button key={item} type="button" aria-pressed="true" onClick={() => onChange(list.filter((x) => x !== item))} className={chipClass(true)}>{item}</button>
      ))}
      {open ? (
        <span className="flex w-full items-center gap-2">
          <Input autoFocus value={text} maxLength={80} aria-label={say('Add my own')} onChange={(e) => setText(e.target.value)} onBlur={add}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} className="h-12 rounded-full bg-card px-4 text-[16px]" />
        </span>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-dashed border-muted-foreground/50 px-4 text-[15.5px] text-foreground hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Plus className="h-4 w-4" aria-hidden="true" />{say('Add my own')}
        </button>
      )}
    </>
  );
}

/** One question and the way to answer it. */
export function AskField({ ex, step, alone, text, onText, state, onState }: Props) {
  const say = useSay();
  const { read } = useReading();
  const id = useId();
  const dayNames = useDayNames();
  const [now] = useState(() => new Date());
  const days = dayNames(now);
  const picks = state.picks[step.id] ?? [];
  const own = state.own[step.id] ?? [];
  const single = step.kind === 'one' || step.kind === 'wait';
  const setPicks = (next: number[], nextOwn = own) => onState((s) => ({ ...s, picks: { ...s.picks, [step.id]: next }, own: { ...s.own, [step.id]: nextOwn } }));
  const at = state.when[step.id] ?? '';
  const [day, time] = [at.slice(0, 10), at.slice(11, 16)];
  const setWhen = (d: string, t: string) => onState((s) => {
    const next = { ...s.when };
    if (d) next[step.id] = `${d}T${t || '12:00'}`; else delete next[step.id];
    return { ...s, when: next };
  });

  const label = alone ? undefined : <p id={id} className="text-[17px] font-semibold leading-snug text-foreground">{read(step.ask)}</p>;
  const labelled = alone ? { 'aria-label': read(step.ask) } : { 'aria-labelledby': id };
  const things = step.kind === 'days' || step.kind === 'each' ? chosenThings(ex, step, state, read) : [];
  return (
    <div className={alone ? 'mt-3' : 'mt-7'}>
      {label}
      {step.hint && <p id={`${id}-hint`} className="mt-1 text-[15.5px] leading-relaxed text-muted-foreground">{read(step.hint)}</p>}

      {step.kind === 'write' && (
        <Textarea {...labelled} aria-describedby={step.hint ? `${id}-hint` : undefined} value={text} rows={3} maxLength={1000} onChange={(e) => onText(e.target.value)} className={`${stepInput} mt-3 min-h-[104px] bg-card leading-relaxed`} />
      )}
      {/* General tips such as "find a calm time to talk" can be dangerous with someone violent. */}
      {step.kind === 'write' && !keepsNothing(ex.id) && (
        <StuckIdeas answer={text} question={step.ask} about={`${ex.id.replace(/[-_]/g, ' ')} ${step.ask}`} example={step.eg ? read(step.eg) : undefined} onUse={onText} />
      )}

      {(step.kind === 'one' || step.kind === 'many' || step.kind === 'wait') && (
        <div role="group" {...labelled} className="mt-3 flex flex-wrap gap-2.5">
          {step.options?.map((option, i) => {
            const on = picks.includes(i);
            return (
              <button key={option} type="button" aria-pressed={on} className={chipClass(on)}
                onClick={() => setPicks(single ? (on ? [] : [i]) : on ? picks.filter((p) => p !== i) : [...picks, i].sort((a, b) => a - b), single ? [] : own)}>
                {read(option)}
              </button>
            );
          })}
          {step.own && <OwnAnswers list={own} single={single} onChange={(next) => setPicks(single ? [] : picks, next)} />}
        </div>
      )}

      {step.kind === 'when' && (
        <div className="mt-3">
          <div role="group" {...labelled} className="flex flex-wrap gap-2.5">
            {days.map((d) => <button key={d.value} type="button" aria-pressed={day === d.value} onClick={() => setWhen(day === d.value ? '' : d.value, time)} className={chipClass(day === d.value)}>{d.name}</button>)}
          </div>
          {day && (
            <label className="mt-4 flex items-center gap-3 text-[16px] text-foreground">
              {say('What time?')}
              <Input type="time" value={time} onChange={(e) => setWhen(day, e.target.value)} className="h-12 w-36 rounded-full bg-card px-4 text-[16px]" />
            </label>
          )}
        </div>
      )}

      {step.kind === 'days' && (
        <ul className="mt-4 divide-y divide-card-border">
          {things.map((thing, i) => (
            <li key={i} className="flex items-center justify-between gap-4 py-3">
              <span id={`${id}-${i}`} className="min-w-0 break-words text-[16.5px] leading-snug text-foreground">{thing}</span>
              <select aria-labelledby={`${id}-${i}`} value={state.days[String(i)] ?? days[(i * 2 + 1) % 7].value}
                onChange={(e) => onState((s) => ({ ...s, days: { ...s.days, [String(i)]: e.target.value } }))}
                className="h-12 max-w-[48%] shrink-0 rounded-full border border-card-border bg-card px-4 text-[16px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {days.map((d) => <option key={d.value} value={d.value}>{d.name}</option>)}
              </select>
            </li>
          ))}
        </ul>
      )}

      {step.kind === 'each' && (
        <div className="mt-2">
          {things.map((thing, i) => (
            <div key={i} className="border-b border-card-border py-4 last:border-b-0">
              <p id={`${id}-${i}`} className="break-words text-[16.5px] font-semibold leading-snug text-foreground">{thing}</p>
              <div role="group" aria-labelledby={`${id}-${i}`} className="mt-2.5 flex flex-wrap gap-2">
                {step.options?.map((option, k) => {
                  const on = state.each[String(i)] === k;
                  return <button key={option} type="button" aria-pressed={on} onClick={() => onState((s) => ({ ...s, each: { ...s.each, [String(i)]: k } }))} className={chipClass(on)}>{read(option)}</button>;
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {step.tip && <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{read(step.tip)}</p>}
    </div>
  );
}
