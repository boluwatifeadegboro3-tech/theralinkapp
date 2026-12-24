import { SplashScreen } from '@/components/SplashScreen';
import { Link, useNavigate } from 'react-router-dom';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { momentImageForPath } from '@/lib/momentImages';
import { SprintDayContent } from '@/components/sprint/SprintDayContent';
import { useStabilitySprint, sprintDays } from '@/hooks/useStabilitySprint';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { focusAreaLabel } from '@/lib/lifeExperiences';
import { firstWeekGuide, focusForDay, orderFocusPicks } from '@/lib/firstWeekGuide';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useToast } from '@/hooks/use-toast';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { useSay } from '@/i18n/plain';

const HERO = momentImageForPath('/moments/starting-again');

export default function StabilitySprint() {
  const say = useSay();
  const { t } = useTranslation('tools');
  usePageMeta({ title: t('stabilitySprint.plain.courseTitle', 'A week to get unstuck'), description: t('stabilitySprint.meta.description') });
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    completedDays,
    completedDayNumbers,
    currentDay,
    sprintStarted,
    sprintCompleted,
    isLoading,
    startSprint,
    completeDay,
    canUnlockNextDay,
  } = useStabilitySprint();
  // The week is applied to what the person chose as focus areas, never guessed from their writing.
  const { ids: focusIds, customEntries, loading: focusLoading } = useFocusAreas();
  const picks = useMemo(
    () => orderFocusPicks(focusIds, customEntries, (id) => focusAreaLabel(t, id)),
    [focusIds, customEntries, t],
  );

  if (isLoading || focusLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <SplashScreen />
      </div>
    );
  }

  const handleComplete = async (reflectionNotes?: string) => {
    try {
    await completeDay.mutateAsync({ dayNumber: currentDay, reflectionNotes });
    if (currentDay === 7) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      toast({ title: t('stabilitySprint.toasts.sprintCompleteTitle'), description: t('stabilitySprint.plain.toastDone', 'Keep these skills going in Daily practice.') });
    } else {
      toast({
        title: t('stabilitySprint.toasts.dayCompleteTitle', { day: currentDay }),
        description: t('stabilitySprint.toasts.dayCompleteDesc', { day: currentDay + 1 }),
      });
    }
    } catch {
      toast({ title: say('Your work has not been saved'), description: say('Your answers are still here. Please try again.'), variant: 'destructive' });
    }
  };

  const handleStart = async () => {
    if (!sprintStarted) {
      try { await startSprint.mutateAsync(); }
      catch { toast({ title: say('Could not start your programme'), description: say('Please try again.'), variant: 'destructive' }); }
    }
  };

  const days = sprintDays(t);
  const alreadyCompletedToday = completedDayNumbers.has(currentDay);
  const waitingForCooldown = sprintStarted && !sprintCompleted && (alreadyCompletedToday || (!canUnlockNextDay && completedDayNumbers.has(currentDay - 1)));
  const nextDay = completedDayNumbers.has(currentDay) ? currentDay + 1 : currentDay;

  const header = (
    <header className="on-photo relative h-52 overflow-hidden sm:h-64">
      {HERO && <img src={HERO} alt="" width={800} height={450} className="absolute inset-0 h-full w-full object-cover" />}
      <span className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/20 to-foreground/10" aria-hidden="true" />
      <div className="absolute left-3 top-[max(0.75rem,env(safe-area-inset-top))] rounded-full bg-card/90">
        <SmartBackButton fallback="/dashboard" label={t('stabilitySprint.back')} />
      </div>
      <div className="absolute inset-x-0 bottom-0 mx-auto max-w-xl px-5 pb-6">
        <h1 className="font-display text-3xl leading-tight text-background">{t('stabilitySprint.plain.courseTitle', 'A week to get unstuck')}</h1>
        <p className="mt-1.5 text-[15px] text-background/90">{t('stabilitySprint.plain.subtitlePractical', 'One practical step a day, for what you are dealing with.')}</p>
      </div>
    </header>
  );

  // What the week is built around, in the person's own chosen words.
  const builtAround = picks.length > 0 ? (
    <section aria-labelledby="first-week-areas" className="space-y-3">
      <h2 id="first-week-areas" className="text-[13px] font-semibold uppercase tracking-[0.12em] text-forest">{t('stabilitySprint.plain.builtAround', 'Built around what you chose')}</h2>
      <ul className="flex flex-wrap gap-2">
        {picks.slice(0, 8).map((p) => (
          <li key={p.label} className="rounded-full border border-card-border bg-card px-3.5 py-2 text-[14px] text-foreground">{p.label}</li>
        ))}
      </ul>
      <Link to="/profile/focus-areas" className="inline-flex min-h-11 items-center text-[14px] font-semibold text-forest hover:underline">
        {t('stabilitySprint.plain.changeAreas', 'Change these')}
      </Link>
    </section>
  ) : (
    <section className="rounded-2xl border border-card-border bg-card p-5">
      <p className="text-[15px] font-semibold text-foreground">{t('stabilitySprint.plain.noAreasTitle', 'Tell us what you want help with')}</p>
      <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{t('stabilitySprint.plain.noAreasBody', 'Choose what is on your mind and each day will be shaped around it. You can also start without choosing.')}</p>
      <Link to="/profile/focus-areas" className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-forest hover:underline">
        {t('stabilitySprint.plain.chooseAreas', 'Choose focus areas')}<ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );

  const dayList = (
    <ol className="divide-y divide-border overflow-hidden rounded-2xl border border-card-border bg-card">
      {days.map((d) => {
        const done = completedDayNumbers.has(d.day);
        const current = sprintStarted && !sprintCompleted && d.day === currentDay && !done;
        const focus = focusForDay(d.day, picks);
        return (
          <li key={d.day} className={cn('flex items-center gap-4 px-5 py-4', current && 'bg-forest/[0.06]')} aria-current={current ? 'step' : undefined}>
            <span className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold',
              done ? 'bg-forest text-background' : current ? 'border-2 border-forest text-forest' : 'bg-muted text-muted-foreground',
            )}>
              {done ? <Check className="h-4 w-4" aria-label={t('stabilitySprint.plain.doneLabel', 'Done')} /> : d.day}
            </span>
            <span className="min-w-0 flex-1">
              <span className={cn('block text-[15px]', done ? 'text-muted-foreground' : 'text-foreground', current && 'font-semibold')}>{d.title}</span>
              {focus && <span className="mt-0.5 block text-[13px] text-muted-foreground">{t('stabilitySprint.plain.forArea', { area: focus.label, defaultValue: 'For: {{area}}' })}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );

  const shell = (children: React.ReactNode) => (
    <div className="min-h-screen bg-background pb-[max(4rem,env(safe-area-inset-bottom))]">
      {header}
      <main className="mx-auto max-w-xl space-y-8 px-5 pt-8">{children}</main>
    </div>
  );

  // Finished: show the person their own week back, in the words they wrote.
  if (sprintCompleted) {
    const written = completedDays
      .filter((d) => d.reflection_notes?.trim())
      .sort((a, b) => a.day_number - b.day_number);
    return shell(
      <>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
          <h2 className="font-display text-2xl text-foreground">{t('stabilitySprint.plain.doneTitle', 'You finished your first week')}</h2>
          <p className="text-[15px] leading-relaxed text-muted-foreground">{t('stabilitySprint.plain.doneBodyPractical', 'You have named what is going on, planned for the hardest moment, tested the thought that kept it going, mapped what sets it off and practised a fairer voice. Today\u2019s Focus carries on from here, one small step each day.')}</p>
        </motion.div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => navigate('/dashboard')} size="lg" className="h-12 flex-1">
            {t('stabilitySprint.plain.toFocus', 'Go to Today\u2019s Focus')}
          </Button>
          <Button onClick={() => navigate('/toolkit?view=skills')} size="lg" variant="outline" className="h-12 flex-1">
            {t('stabilitySprint.plain.toPractice', 'Go to Daily practice')}
          </Button>
        </div>
        {written.length > 0 && (
          <section aria-labelledby="first-week-written" className="space-y-4">
            <h2 id="first-week-written" className="text-[13px] font-semibold uppercase tracking-[0.12em] text-forest">{t('stabilitySprint.plain.youWrote', 'What you wrote this week')}</h2>
            <ul className="space-y-3">
              {written.map((d) => (
                <li key={d.id} className="rounded-2xl border border-card-border bg-card p-5">
                  <p className="text-[13px] font-semibold text-muted-foreground">{days[d.day_number - 1]?.title}</p>
                  <p className="mt-1.5 whitespace-pre-line break-words text-[15px] leading-relaxed text-foreground">{d.reflection_notes}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
        {dayList}
      </>,
    );
  }

  // Not started
  if (!sprintStarted) {
    return shell(
      <>
        <p className="text-[16px] leading-relaxed text-foreground">{t('stabilitySprint.plain.introPractical', 'Seven days, about five minutes each. Each day asks one question about what you are actually dealing with and gives you one practical thing to do about it, the way a therapist would. You do one, then come back tomorrow for the next.')}</p>
        {builtAround}
        <Button onClick={handleStart} disabled={startSprint.isPending} size="lg" className="h-12 w-full">
          {t('stabilitySprint.plain.start', 'Start day 1')}
        </Button>
        {dayList}
      </>,
    );
  }

  // Waiting for tomorrow: say what is coming and what to carry until then.
  if (waitingForCooldown) {
    const doneDay = Math.max(1, nextDay - 1);
    const guide = firstWeekGuide(doneDay, picks);
    const nextFocus = focusForDay(nextDay, picks);
    return shell(
      <>
        <section className="rounded-2xl border border-card-border bg-card p-6" aria-labelledby="first-week-next">
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-forest">{t('stabilitySprint.plain.dayDone', { day: doneDay, defaultValue: 'Day {{day}} done' })}</p>
          <h2 id="first-week-next" className="mt-2 font-display text-[22px] leading-snug text-foreground">
            {t('stabilitySprint.plain.comeBackFor', { day: nextDay, title: days[nextDay - 1]?.title, defaultValue: 'Tomorrow, day {{day}}: {{title}}' })}
          </h2>
          {guide.tomorrow && <p className="mt-3 text-[15px] leading-relaxed text-foreground/85">{guide.tomorrow}</p>}
          {guide.tomorrowAsk && (
            <div className="mt-5 rounded-2xl bg-forest/[0.06] p-5">
              <p className="text-[13px] font-semibold text-forest">
                {nextFocus
                  ? t('stabilitySprint.plain.tomorrowFor', { area: nextFocus.label, defaultValue: 'Tomorrow is for: {{area}}' })
                  : t('stabilitySprint.plain.tomorrowQuestion', "Tomorrow's question")}
              </p>
              <p className="mt-2 font-display text-[19px] leading-snug text-foreground">{guide.tomorrowAsk}</p>
            </div>
          )}
          {guide.untilThen && (
            <div className="mt-6 border-t border-border pt-6">
              <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{t('stabilitySprint.plain.untilThenLabel', 'Between now and then')}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-foreground">{guide.untilThen.replace(/^Until then, (.)/, (_m, c: string) => c.toUpperCase())}</p>
            </div>
          )}
          <p className="mt-4 text-[13px] text-muted-foreground">{t('stabilitySprint.plain.comeBackHint', 'Each day opens 24 hours after the last one.')}</p>
        </section>
        <Button onClick={() => navigate('/dashboard')} size="lg" variant="outline" className="h-12 w-full">
          {t('stabilitySprint.plain.backHome', 'Back to Home')}
        </Button>
        {dayList}
      </>,
    );
  }

  // Today's day
  const guide = firstWeekGuide(currentDay, picks);
  return shell(
    <>
      <section aria-labelledby="first-week-today" className="space-y-4">
        <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-forest">{t('stabilitySprint.dayOf', { day: currentDay, total: 7 })}</p>
        <h2 id="first-week-today" className="font-display text-[26px] leading-tight text-foreground">{days[currentDay - 1]?.title}</h2>
        <p className="text-[16px] leading-relaxed text-foreground/85">{guide.why}</p>
        <div className="rounded-2xl bg-forest/[0.06] p-5">
          {guide.focus && <p className="text-[13px] font-semibold text-forest">{t('stabilitySprint.plain.todayFor', { area: guide.focus.label, defaultValue: 'Today is for: {{area}}' })}</p>}
          {currentDay === 7 && picks.length > 0 && (
            <p className="text-[13px] font-semibold text-forest">{t('stabilitySprint.plain.weekFor', { areas: picks.slice(0, 6).map((p) => p.label).join(', '), defaultValue: 'This week was for: {{areas}}' })}</p>
          )}
          {guide.ask && <p className={cn('font-display text-[19px] leading-snug text-foreground', guide.focus && 'mt-3')}>{guide.ask}</p>}
          <p className={cn('text-[15px] leading-relaxed text-foreground', (guide.ask || guide.focus || (currentDay === 7 && picks.length > 0)) && 'mt-3')}>{guide.lens}</p>
        </div>
      </section>
      <SprintDayContent
        key={currentDay}
        dayNumber={currentDay}
        question={guide.ask}
        onComplete={handleComplete}
        isCompleting={completeDay.isPending}
      />
    </>,
  );
}
