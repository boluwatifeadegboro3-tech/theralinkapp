import { SplashScreen } from '@/components/SplashScreen';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { momentImageForPath } from '@/lib/momentImages';
import { SprintDayContent } from '@/components/sprint/SprintDayContent';
import { useStabilitySprint, sprintDays } from '@/hooks/useStabilitySprint';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useToast } from '@/hooks/use-toast';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';

const HERO = momentImageForPath('/moments/starting-again');

export default function StabilitySprint() {
  const { t } = useTranslation('tools');
  usePageMeta({ title: t('stabilitySprint.plain.title', 'Your first week'), description: t('stabilitySprint.meta.description') });
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    completedDayNumbers,
    currentDay,
    sprintStarted,
    sprintCompleted,
    isLoading,
    startSprint,
    completeDay,
    canUnlockNextDay,
  } = useStabilitySprint();
  if (isLoading) {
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
      toast({ title: 'Your work has not been saved', description: 'Your answers are still here. Please try again.', variant: 'destructive' });
    }
  };

  const handleStart = async () => {
    if (!sprintStarted) {
      try { await startSprint.mutateAsync(); }
      catch { toast({ title: 'Could not start your programme', description: 'Please try again.', variant: 'destructive' }); }
    }
  };

  const days = sprintDays(t);
  const alreadyCompletedToday = completedDayNumbers.has(currentDay);
  const waitingForCooldown = sprintStarted && !sprintCompleted && (alreadyCompletedToday || (!canUnlockNextDay && completedDayNumbers.has(currentDay - 1)));
  const nextDay = completedDayNumbers.has(currentDay) ? currentDay + 1 : currentDay;

  const header = (
    <header className="relative h-48 overflow-hidden sm:h-56">
      {HERO && <img src={HERO} alt="" width={800} height={450} className="absolute inset-0 h-full w-full object-cover" />}
      <span className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/20 to-foreground/10" aria-hidden="true" />
      <div className="absolute left-3 top-3 rounded-full bg-card/90">
        <SmartBackButton fallback="/dashboard" label={t('stabilitySprint.back')} />
      </div>
      <div className="absolute inset-x-0 bottom-0 mx-auto max-w-lg px-4 pb-4">
        <h1 className="font-display text-3xl leading-tight text-background">{t('stabilitySprint.plain.title', 'Your first week')}</h1>
        <p className="mt-1 text-[14px] text-background/90">{t('stabilitySprint.plain.subtitle', 'One short step a day for seven days.')}</p>
      </div>
    </header>
  );

  const dayList = (
    <ol className="divide-y divide-border overflow-hidden rounded-2xl border border-card-border bg-card">
      {days.map((d) => {
        const done = completedDayNumbers.has(d.day);
        const current = sprintStarted && !sprintCompleted && d.day === currentDay && !done;
        return (
          <li key={d.day} className={cn('flex items-center gap-3 px-4 py-3', current && 'bg-forest/[0.06]')} aria-current={current ? 'step' : undefined}>
            <span className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold',
              done ? 'bg-forest text-background' : current ? 'border-2 border-forest text-forest' : 'bg-muted text-muted-foreground',
            )}>
              {done ? <Check className="h-4 w-4" aria-label={t('stabilitySprint.plain.doneLabel', 'Done')} /> : d.day}
            </span>
            <span className={cn('min-w-0 flex-1 text-[15px]', done ? 'text-muted-foreground' : 'text-foreground', current && 'font-semibold')}>{d.title}</span>
          </li>
        );
      })}
    </ol>
  );

  // Finished
  if (sprintCompleted) {
    return (
      <div className="min-h-screen bg-background pb-10">
        {header}
        <main className="mx-auto max-w-lg space-y-5 px-4 pt-6">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
            <h2 className="font-display text-2xl text-foreground">{t('stabilitySprint.plain.doneTitle', 'You finished your first week')}</h2>
            <p className="text-[15px] text-muted-foreground">{t('stabilitySprint.plain.doneBody', 'Keep these skills going in Daily practice.')}</p>
          </motion.div>
          <Button onClick={() => navigate('/toolkit?view=skills')} size="lg" className="w-full">
            {t('stabilitySprint.plain.toPractice', 'Go to Daily practice')}
          </Button>
          {dayList}
        </main>
      </div>
    );
  }

  // Not started, or waiting for tomorrow
  if (!sprintStarted || waitingForCooldown) {
    return (
      <div className="min-h-screen bg-background pb-10">
        {header}
        <main className="mx-auto max-w-lg space-y-5 px-4 pt-6">
          {!sprintStarted ? (
            <Button onClick={handleStart} disabled={startSprint.isPending} size="lg" className="w-full">
              {t('stabilitySprint.plain.start', 'Start day 1')}
            </Button>
          ) : (
            <div className="rounded-2xl border border-card-border bg-card p-4">
              <p className="font-semibold text-foreground">{t('stabilitySprint.plain.comeBack', { day: nextDay, defaultValue: 'Day {{day}} opens tomorrow' })}</p>
              <p className="mt-1 text-[14px] text-muted-foreground">{t('stabilitySprint.plain.comeBackHint', 'Each day opens 24 hours after the last one.')}</p>
            </div>
          )}
          {dayList}
        </main>
      </div>
    );
  }

  // Today's day
  return (
    <div className="min-h-screen bg-background pb-10">
      {header}
      <main className="mx-auto max-w-lg space-y-6 px-4 pt-6">
        <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-forest">{t('stabilitySprint.dayOf', { day: currentDay, total: 7 })}</p>
        <SprintDayContent
          key={currentDay}
          dayNumber={currentDay}
          onComplete={handleComplete}
          isCompleting={completeDay.isPending}
        />
      </main>
    </div>
  );
}
