import { useState, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronRight, Leaf, Target } from 'lucide-react';
import { useRealLifeInsights } from '@/hooks/useRealLifeInsights';
import { CardHeader } from '@/components/growth/CardHeader';
import { BrandLoader } from '@/components/BrandLoader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useProgressStory } from '@/hooks/useProgressStory';
import { DayPage, MonthPage } from '@/components/growth/MonthPage';
import { MonthInReview } from '@/components/growth/MonthInReview';
import { LookBackLinks } from '@/components/growth/LookBackLinks';
import { lifeReady, fromOwnWords } from '@/lib/lifeEvidence';
import { InsightTabs } from '@/components/growth/InsightSections';
import { ShareWithTherapistCard } from '@/components/growth/ShareWithTherapistCard';
import { AssessmentProgressCard, HowYouCopeCard, PrintSummaryButton } from '@/components/growth/ProgressExtras';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { useActiveGoal, useGoalProgressSince, daysBetween, goalMovement, nextCheckpoint } from '@/hooks/useWellbeingGoal';
import { MirrorCard } from '@/components/growth/MirrorCard';
import { LoadFailed } from '@/components/common/LoadFailed';
import { readDay, readMonth } from '@/lib/progressMonth';
import { useSay } from '@/i18n/plain';

/** Everything behind "Sleep, check-ups and more", each on its own page in the address (`?tab=`). */
const PARTS = {
  steady: { title: 'Sleep and hard days', hint: 'How sleep affects your mood, and how you bounce back.' },
  checks: { title: 'Check-ups and focus', hint: 'Your check-up results and the goal you are working on.' },
  life: { title: 'Your life', hint: 'Things you mention again and again in what you write.' },
  more: { title: 'Share and look back', hint: 'Send a summary to your therapist or doctor, or look back over your month.' },
};
type Part = keyof typeof PARTS;
const isPart = (tab: string | null): tab is Part => !!tab && Object.keys(PARTS).includes(tab);

/**
 * With an active goal, a short teaser: the day, how it moved since the start
 * (once there is enough behind it) and the next checkpoint. The full detail
 * lives on /focus/goal. With no goal it shows nothing.
 */
function GoalProgressSection() {
  const { t } = useTranslation('dashboard');
  const say = useSay();
  const { data: goal, isLoading } = useActiveGoal();
  const { data: progressSince } = useGoalProgressSince(goal);
  if (isLoading) return null;

  // No goal, no card: setting a focus already has its own entry point (the
  // dashboard's Today's Focus card), so a prompt repeating that here just
  // added a section with nothing of its own to show.
  if (!goal) return null;

  const current = progressSince?.current ?? null;
  const checkInCount = progressSince?.checkInCount ?? 0;
  const movement = goalMovement(goal, current);
  const dayNumber = Math.max(1, daysBetween(goal.started_on, new Date().toISOString().slice(0, 10)) + 1);
  const pctElapsed = Math.max(0, Math.min(1, dayNumber / goal.timeframe_days));
  const today = new Date().toISOString().slice(0, 10);
  const checkpoint = nextCheckpoint(goal, today);
  const checkpointDays = checkpoint ? daysBetween(today, checkpoint.date) : null;
  // Same 3-check-in floor useProgressStory.ts already applies everywhere
  // else it compares a before/after — a one- or two-entry comparison can
  // swing wildly and shouldn't read as a confident "better"/"harder" claim.
  const showMovement = movement != null && checkInCount >= 3;

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
      <CardHeader title={t('growthPage.sections.focusTitle')} icon={Target} />
      <p className="mt-3 text-sm font-semibold text-foreground">{goal.statement}</p>

      <div className="mt-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{t('focusGoal.active.dayOf', { day: dayNumber, total: goal.timeframe_days })}</span>
          {checkpointDays != null && (
            <span>{checkpointDays <= 0 ? t('growthPage.goalProgress.checkpointToday') : t('growthPage.goalProgress.checkpointIn', { count: checkpointDays })}</span>
          )}
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary" style={{ width: `${pctElapsed * 100}%` }} />
        </div>
      </div>

      {showMovement ? (
        <p className="mt-3 text-xs text-muted-foreground">
          {Math.abs(movement!) < 0.5
            ? t('focusGoal.active.aboutTheSame')
            : movement! > 0
              ? say('Going better than when you started.')
              : say('Going harder than when you started.')}
          {' '}
          {t('focusGoal.active.sinceStartedCount', { count: checkInCount })}
        </p>
      ) : (
        <p className="mt-3 text-xs text-muted-foreground">{t('focusGoal.active.notEnoughToCompare')}</p>
      )}

      <Link to="/focus/goal" className="mt-3 inline-block text-xs font-medium text-primary">
        {t('focusGoal.active.seeTheDetail')}
      </Link>
    </section>
  );
}

function NotEnoughYet({ text }: { text: string }) {
  const say = useSay();
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-6 text-center">
      <Leaf className="mx-auto h-6 w-6 text-forest" aria-hidden="true" />
      <p className="mt-3 font-display text-lg text-foreground">{say('Keep checking in')}</p>
      <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground">{text}</p>
    </div>
  );
}

function ProgressInsights() {
  const say = useSay();
  const real = useRealLifeInsights();
  const paused = real.error instanceof Error && real.error.message === 'insights_paused';
  return (<>
    {paused && (
      <p role="status" className="mb-4 rounded-xl border-l-2 border-primary/60 bg-primary/[0.03] px-4 py-3 text-sm text-muted-foreground">
        {say('Written insights are taking a short pause and will come back on their own. Everything you have logged is safe and still shown below.')}
      </p>
    )}
    {real.isLoading ? <BrandLoader /> : !lifeReady([real.data?.patterns, real.data?.goingWell, real.data?.changing, real.data?.helps]) ? (
      <NotEnoughYet text={say('Shows once you have written about the same things on a few different days.')} />
    ) : (
      <InsightTabs
        real={{ patterns: fromOwnWords(real.data?.patterns), goingWell: fromOwnWords(real.data?.goingWell), changing: fromOwnWords(real.data?.changing) }}
        patterns={[]}
        goingWell={[]}
        changes={[]}
        carrying={[]}
        habitImpacts={[]}
        helps={[]}
        realHelps={fromOwnWords(real.data?.helps)}
      />
    )}
  </>);
}

/** The share page is the only one that needs the 30-day summary in words. */
function SharePart() {
  const { t } = useTranslation('dashboard');
  const { data, isError, refetch } = useProgressStory('30d');
  const { therapistClientId } = useLinkedTherapist();
  const [monthOpen, setMonthOpen] = useState(false);
  if (isError && !data) return <LoadFailed onRetry={() => void refetch()} />;
  if (!data) return <BrandLoader />;
  return (
    <>
      <ShareWithTherapistCard therapistLinkId={therapistClientId} summary={data.summary} />
      <PrintSummaryButton summary={data.summary} score={data.wellbeingScore} />
      <details open={monthOpen} onToggle={(e) => setMonthOpen((e.currentTarget as HTMLDetailsElement).open)} className="group rounded-2xl border border-border/70 bg-card p-5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-lg text-foreground">
          {t('progress.monthInReview.seeSection')}
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        {monthOpen && <div className="mt-4"><MonthInReview /></div>}
      </details>
      <LookBackLinks />
      <PrivacyNote />
    </>
  );
}

function Title({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <header>
      <h1 className="font-display text-[34px] leading-tight text-foreground">{children}</h1>
      {hint && <p className="mt-1.5 text-[16px] leading-relaxed text-muted-foreground">{hint}</p>}
    </header>
  );
}

export default function Growth() {
  const say = useSay();
  usePageMeta({ title: 'Progress | Theralink', description: 'How you have been' });
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [now] = useState(() => new Date());
  const tab = params.get('tab');
  const day = readDay(params.get('day'), now);
  const month = readMonth(params.get('month'), now);
  const back = (to: string) => <SmartBackButton fallback={to} label="" ariaLabel={say('Back')} size="icon" className="-ms-2 h-11 w-11" />;

  let page: ReactNode;
  if (params.has('day') && !day) return <Navigate to="/progress" replace />;
  if (day) page = <>{back(`/progress?month=${day.slice(0, 7)}`)}<DayPage day={day} /></>;
  else if (isPart(tab)) {
    page = (
      <div className="max-w-3xl space-y-6">
        {back('/progress?tab=all')}
        <Title hint={say(PARTS[tab].hint)}>{say(PARTS[tab].title)}</Title>
        {tab === 'steady' && <><MirrorCard /><HowYouCopeCard /></>}
        {tab === 'checks' && <><AssessmentProgressCard /><GoalProgressSection /></>}
        {tab === 'life' && <ProgressInsights />}
        {tab === 'more' && <SharePart />}
      </div>
    );
  } else if (tab === 'all') {
    page = (
      <div className="max-w-xl">
        {back('/progress')}
        <Title>{say('More')}</Title>
        <ul className="mt-5 divide-y divide-border border-y border-border">
          {(Object.keys(PARTS) as Part[]).map((key) => (
            <li key={key}>
              <Link to={`/progress?tab=${key}`} className="flex min-h-[68px] items-center gap-3 rounded-lg py-3 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-semibold text-foreground">{say(PARTS[key].title)}</span>
                  <span className="block text-[15px] leading-snug text-muted-foreground">{say(PARTS[key].hint)}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  } else {
    page = (
      <div className="space-y-5">
        <Title>{say('Progress')}</Title>
        <MonthPage month={month} now={now} onMonth={(key) => navigate(`/progress?month=${key}`, { replace: true })} onDay={(key) => navigate(`/progress?day=${key}`)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-28 text-foreground md:pb-0">
      <DesktopShell>
        <main className="w-full px-5 py-6 sm:px-6 md:py-8 lg:px-8"><div className="mx-auto max-w-5xl">{page}</div></main>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
