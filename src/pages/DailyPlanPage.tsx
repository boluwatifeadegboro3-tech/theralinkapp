import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { LoadFailed } from '@/components/common/LoadFailed';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useReading } from '@/hooks/useReading';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { useDailyPlan } from '@/hooks/useDailyPlan';
import { useBackOverride } from '@/lib/backOverride';
import { useSay } from '@/i18n/plain';
import { DAILY_PLANS, type DailyPlan } from '@/config/dailyPlans';
import { currentPlanDay, fillPlanText, PLAN_STEPS, type PlanAnswers, type PlanStep } from '@/lib/dailyPlan';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { hourLabel } from '@/lib/dailyPlan';

const HOURS = ['6', '7', '8', '9', '10', '11'];

/** Shows the person's own words picked out inside a plan sentence. */
function Highlighted({ text, words }: { text: string; words: string[] }) {
  const mine = words.map((w) => w.trim()).filter((w) => w.length > 1);
  if (!mine.length) return <>{text}</>;
  const re = new RegExp(`(${mine.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
  return <>{text.split(re).map((part, i) => (mine.includes(part) ? <mark key={i} className="rounded-md bg-sage-pale px-1 text-forest">{part}</mark> : part))}</>;
}

function PlanSetup({ plan, initial, onStart }: { plan: DailyPlan; initial: PlanAnswers; onStart: (a: PlanAnswers) => Promise<boolean> }) {
  const say = useSay();
  const { read } = useReading();
  const [choice, setChoice] = useState<string | null>(null);
  const [situation, setSituation] = useState(initial.situation ?? '');
  const [goal, setGoal] = useState(initial.goal ?? '');
  const [time, setTime] = useState(initial.time ?? '8');
  const { i18n } = useTranslation();
  const [saving, setSaving] = useState(false);
  // A tapped choice goes into sentences, so English starts it in lower case ("before work or study").
  const chipText = (x: string) => (i18n.language.startsWith('en') ? read(x).charAt(0).toLowerCase() + read(x).slice(1) : read(x));
  const dirty = !saving && (situation !== (initial.situation ?? '') || goal !== (initial.goal ?? ''));
  const guard = useUnsavedChangesGuard(dirty);
  const chip = (on: boolean) => cn('rounded-full border px-3.5 py-2 text-[13.5px] font-medium transition-colors', on ? 'border-forest bg-forest text-background' : 'border-card-border bg-card text-foreground hover:bg-muted/50');
  // One question at a time; Back returns to the question before.
  const [step, setStep] = useState(0);
  const last = step === 2;
  useBackOverride(step > 0 ? () => setStep((n) => n - 1) : null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    titleRef.current?.focus();
    window.scrollTo?.({ top: 0 });
  }, [step]);
  const question = [read(plan.situationQuestion), read(plan.goalQuestion), say('When suits you for your morning step?')][step];
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!last) { setStep(step + 1); return; }
        setSaving(true);
        guard.allowNavigation();
        const ok = await onStart({ situation: situation.trim() || (choice ? chipText(choice) : ''), goal: goal.trim(), time });
        if (!ok) setSaving(false);
      }}
    >
      <UnsavedChangesDialog guard={guard} whatIsLost={say('the answers you wrote')} />
      <p className="text-[13px] font-medium text-muted-foreground">{say('Make it yours')} · {say('{{number}} of {{total}}', { number: step + 1, total: 3 })}</p>
      <h1 ref={titleRef} tabIndex={-1} id="plan-question" className="mt-2 font-display text-[27px] leading-tight text-foreground outline-none">{question}</h1>
      {step === 0 && <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">{say('Three questions so each day fits your life. You can change them later.')}</p>}
      <div className="mt-6">
        {step === 0 && (
          <>
            <div role="group" aria-labelledby="plan-question" className="flex flex-wrap gap-2">
              {plan.situations.map((s) => (
                <button key={s} type="button" aria-pressed={choice === s} onClick={() => { setChoice(s); if (!situation.trim() || plan.situations.some((x) => chipText(x) === situation)) setSituation(chipText(s)); }} className={chip(choice === s)}>{read(s)}</button>
              ))}
            </div>
            <label className="mt-6 block text-[13px] text-muted-foreground" htmlFor="plan-situation">{say('In your own words')}</label>
            <Input id="plan-situation" value={situation} maxLength={120} onChange={(e) => setSituation(e.target.value)} className="mt-1.5" />
          </>
        )}
        {step === 1 && <Input id="plan-goal" aria-labelledby="plan-question" value={goal} maxLength={120} placeholder={read(plan.goalPlaceholder)} onChange={(e) => setGoal(e.target.value)} />}
        {step === 2 && (
          <div role="group" aria-labelledby="plan-question" className="flex flex-wrap gap-2">
            {HOURS.map((h) => <button key={h} type="button" aria-pressed={time === h} onClick={() => setTime(h)} className={chip(time === h)}>{hourLabel(h, i18n.language)}</button>)}
          </div>
        )}
      </div>
      <button type="submit" disabled={saving} className="mt-8 h-12 w-full rounded-full bg-forest text-[15px] font-semibold text-background transition-opacity disabled:opacity-60">
        {!last ? say('Next') : initial.situation || initial.goal ? say('Save my answers') : say('Start Day 1')}
      </button>
    </form>
  );
}

function PlanDayView({ plan, answers, dayNumber, today, row, onToggle, onSaveNote }: {
  plan: DailyPlan; answers: PlanAnswers; dayNumber: number; today: number;
  row: { done_steps: string[]; evening_note: string | null } | undefined;
  onToggle: (step: PlanStep) => void; onSaveNote: (note: string) => Promise<boolean>;
}) {
  const say = useSay();
  const { read } = useReading();
  const day = plan.days[dayNumber - 1];
  const { i18n } = useTranslation();
  const week = Math.ceil(dayNumber / 7);
  const [note, setNote] = useState(row?.evening_note ?? '');
  const guard = useUnsavedChangesGuard(note.trim() !== (row?.evening_note ?? '').trim());
  const fill = (s: string) => fillPlanText(read(s), s, answers, { situation: read(plan.defaults.situation), goal: read(plan.defaults.goal) }, hourLabel(answers.time, i18n.language));
  const words = [answers.situation ?? '', answers.goal ?? ''];
  const done = (s: PlanStep) => row?.done_steps.includes(s) ?? false;
  const allDone = PLAN_STEPS.every(done);
  const next = plan.days[dayNumber];
  // When the last step is ticked, bring the "day done" card into view so finishing is noticed.
  const doneRef = useRef<HTMLDivElement>(null);
  const wasDone = useRef(allDone);
  useEffect(() => {
    if (allDone && !wasDone.current) doneRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    wasDone.current = allDone;
  }, [allDone]);
  const labels: Record<PlanStep, string> = {
    morning: `${say('Morning')} · ${hourLabel(answers.time, i18n.language)}`,
    action: say('During your day'),
    evening: say('Evening check'),
  };
  return (
    <div>
      <UnsavedChangesDialog guard={guard} whatIsLost={say('your evening answer')} />
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-sage">{read(plan.title)} · {say('Week {{number}}', { number: week })}</p>
      <h1 className="mt-1.5 font-display text-[27px] leading-tight text-foreground">{say('Day {{number}}', { number: dayNumber })} · {fill(day.title)}</h1>
      <ol className="mt-3 flex gap-1" aria-label={say('Day {{number}} of {{total}}', { number: dayNumber, total: plan.days.length })}>
        {plan.days.map((_, i) => (
          <li key={i} className={cn('h-1.5 flex-1 rounded-full', i + 1 < today ? 'bg-forest' : i + 1 === today ? 'bg-sage' : 'bg-muted')}>
            {i + 1 <= today ? <Link to={`?day=${i + 1}`} replace className="block h-full w-full" aria-label={say('Day {{number}}', { number: i + 1 })} /> : null}
          </li>
        ))}
      </ol>
      {dayNumber % 7 === 1 && <p className="mt-4 rounded-[16px] bg-sage-pale/70 px-4 py-3 text-[14px] leading-relaxed text-forest"><span className="block font-semibold">{fill(plan.weeks[week - 1].title)}</span>{fill(plan.weeks[week - 1].intro)}</p>}
      <p className="mt-4 font-display text-[17px] italic leading-relaxed text-foreground/80">{fill(day.idea)}</p>
      <ul className="mt-4 space-y-3">
        {PLAN_STEPS.map((step) => (
          <li key={step} className="flex gap-3 rounded-[20px] border border-card-border bg-card p-4">
            <button
              type="button"
              role="checkbox"
              aria-checked={done(step)}
              aria-label={labels[step]}
              onClick={() => onToggle(step)}
              className={cn('mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors', done(step) ? 'border-forest bg-forest text-background' : 'border-sage/60 bg-card')}
            >
              {done(step) && <Check className="h-4 w-4" aria-hidden="true" />}
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-sage">{labels[step]}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-foreground"><Highlighted text={fill(day[step])} words={words} /></p>
              {step === 'evening' && (
                <div className="mt-3 space-y-2">
                  <label htmlFor="plan-note" className="sr-only">{say('Your answer')}</label>
                  <Textarea id="plan-note" value={note} maxLength={2000} rows={2} placeholder={say('Write a line…')} onChange={(e) => setNote(e.target.value)} />
                  {note.trim() !== (row?.evening_note ?? '').trim() && (
                    <button type="button" onClick={async () => { if (await onSaveNote(note)) guard.allowNavigation(); }} className="h-10 rounded-full bg-forest px-5 text-[14px] font-semibold text-background">{say('Save')}</button>
                  )}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      {dayNumber < today && <Link to="?" replace className="mt-5 block w-full rounded-full border border-card-border bg-card py-3.5 text-center text-[15px] font-semibold text-forest">{say('Back to today')}</Link>}
      {allDone && dayNumber === today ? (
        <div ref={doneRef} role="status" className="mt-5 rounded-[22px] bg-forest p-5 text-background">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-background/15"><Check className="h-5 w-5" aria-hidden="true" /></span>
          <p className="mt-3 font-display text-[22px] leading-snug">{say('Day {{number}} done', { number: dayNumber })}</p>
          {next ? (
            <>
              <p className="mt-1 text-[14px] leading-relaxed text-background/85">{say('Well done for showing up today. Tomorrow opens with:')}</p>
              <p className="mt-3 rounded-[14px] bg-background/10 px-4 py-3 text-[14.5px] leading-relaxed">
                <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-background/70">{say('Day {{number}}', { number: dayNumber + 1 })}</span>
                <span className="mt-0.5 block font-semibold">{fill(next.title)}</span>
                <span className="mt-0.5 block text-background/80">{fill(next.idea)}</span>
              </p>
            </>
          ) : (
            <p className="mt-1 text-[14px] leading-relaxed text-background/85">{say('You finished all {{number}} days. Keep the habits that helped.', { number: plan.days.length })}</p>
          )}
          <Link to="/dashboard" className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-background px-5 text-[14.5px] font-semibold text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-forest">
            {say('Back to Home')}<ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <p className="mt-6 text-center text-[13px] text-muted-foreground">{say('The next day opens tomorrow. Missed a day? You carry on where you left off.')}</p>
      )}
      <Link to={`/plan/${plan.area}?setup=1`} className="mt-2 block text-center text-[13px] font-medium text-forest underline-offset-4 hover:underline">{say('Change my answers')}</Link>
    </div>
  );
}

/** /plan/:area: set-up, then one day at a time. */
export default function DailyPlanPage() {
  const { area = '' } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const say = useSay();
  const { read } = useReading();
  const plan = DAILY_PLANS[area];
  const { loading, failed, retry, plan: mine, days, start, toggleStep, saveNote } = useDailyPlan(area);
  usePageMeta({ title: plan ? read(plan.title) : say('Daily plan'), description: plan ? read(plan.summary) : '' });
  const today = plan ? currentPlanDay(days, plan.days.length) : 1;
  const wanted = Number(params.get('day'));
  const dayNumber = wanted >= 1 && wanted <= today ? wanted : today;
  const setup = !mine || params.get('setup') === '1';

  return (
    <div className="min-h-screen flex flex-col bg-background pb-[var(--bottom-nav-height)] md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
        <header className="bg-background">
          <PageContainer as="div" size="narrow" insetFromShell className="h-14 flex items-center">
            <SmartBackButton label="" size="icon" ariaLabel={say('Back')} className="h-9 w-9 text-muted-foreground" />
          </PageContainer>
        </header>
        <PageContainer as="main" size="narrow" insetFromShell className="flex-1 pt-1 pb-10">
          {!plan ? (
            <p className="text-muted-foreground">{say('This plan is not available.')}</p>
          ) : loading ? (
            <BrandLoader />
          ) : failed ? (
            <LoadFailed onRetry={retry} />
          ) : setup ? (
            <PlanSetup
              plan={plan}
              initial={mine?.answers ?? {}}
              onStart={async (answers) => {
                const ok = await start(area, answers);
                if (ok) navigate(`/plan/${area}`, { replace: true });
                return ok;
              }}
            />
          ) : (
            <>
              {mine?.status !== 'active' && (
                <button type="button" onClick={() => void start(area, mine?.answers ?? {})} className="mb-4 w-full rounded-full border border-card-border bg-card py-3 text-[14.5px] font-semibold text-forest">{say('Make this my plan on Home')}</button>
              )}
              <PlanDayView
                key={dayNumber}
                plan={plan}
                answers={mine?.answers ?? {}}
                dayNumber={dayNumber}
                today={today}
                row={days.find((d) => d.day_number === dayNumber)}
                onToggle={(step) => void toggleStep(dayNumber, step)}
                onSaveNote={(note) => saveNote(dayNumber, note)}
              />
            </>
          )}
        </PageContainer>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
