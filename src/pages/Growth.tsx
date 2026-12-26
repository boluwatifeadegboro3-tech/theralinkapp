import { useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { ChevronDown, Target, Leaf } from 'lucide-react';
import { useRealLifeInsights } from '@/hooks/useRealLifeInsights';
import { CardHeader } from '@/components/growth/CardHeader';
import { BrandLoader } from '@/components/BrandLoader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useProgressStory, type StoryRange, type DayPoint, type ChangeItem, type JourneyItem } from '@/hooks/useProgressStory';
import { EmptyProgressState } from '@/components/growth/EmptyProgressState';
import { MoodTrendChart } from '@/components/growth/MoodTrendChart';
import { MonthInReview } from '@/components/growth/MonthInReview';
import { LookBackLinks } from '@/components/growth/LookBackLinks';
import { lifeReady, fromOwnWords } from '@/lib/lifeEvidence';
import { InsightTabs } from '@/components/growth/InsightSections';
import { ShareWithTherapistCard } from '@/components/growth/ShareWithTherapistCard';
import { AssessmentProgressCard, HowYouCopeCard, PrintSummaryButton } from '@/components/growth/ProgressExtras';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { useActiveGoal, useGoalProgressSince, daysBetween, goalMovement, nextCheckpoint } from '@/hooks/useWellbeingGoal';
import { bandFor100, bandLabel, bandStyle, type WellbeingBand } from '@/lib/wellbeingBands';
import { Button } from '@/components/ui/button';
import { TabsContent } from '@/components/ui/tabs';
import { ProgressTabs, PROGRESS_TABS, type ProgressTab } from '@/components/growth/ProgressTabs';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import PROGRESS_HERO from '@/assets/moments/life-figured-out.webp';
import { MirrorCard } from '@/components/growth/MirrorCard';
import { LoadFailed } from '@/components/common/LoadFailed';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

const getRanges = (t: TFunction): { value: StoryRange; label: string }[] => [
  { value: '7d', label: t('growthPage.ranges.7d') }, { value: '30d', label: t('growthPage.ranges.30d') },
  { value: '90d', label: t('growthPage.ranges.90d') }, { value: '1y', label: t('growthPage.ranges.1y') },
];

/**
 * A single 0-100 magnitude read as a real meter, not a bare number — the
 * stat-tile-with-a-ring treatment this page lacked. Stroke color follows the
 * same band semantics already used for the pill badge below it (never color
 * alone: the band label always renders beside it), reusing colors already
 * established elsewhere in this exact page (primary for good, amber for
 * mixed, destructive for hard) rather than inventing a new palette.
 */
const RING_STROKE: Record<WellbeingBand, string> = {
  doingWell: 'hsl(var(--primary))',
  gettingBy: 'hsl(var(--sage))',
  struggling: 'hsl(var(--destructive))',
};

function ScoreRing({ score, band }: { score: number | null; band: WellbeingBand | null }) {
  const say = useSay();
  const size = 132;
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = score != null ? Math.max(0, Math.min(100, score)) / 100 : 0;
  const offset = circumference * (1 - pct);
  const color = band ? RING_STROKE[band] : say('hsl(var(--muted-foreground) / 0.25)');

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="hsl(var(--border))" strokeWidth={stroke} />
        {score != null && (
          <circle
            cx={size / 2} cy={size / 2} r={radius} fill="none"
            stroke={color} strokeWidth={stroke} strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {score != null ? (
          <>
            <span className="font-display text-3xl leading-none text-foreground">{score}</span>
            <span className="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground">/ 100</span>
          </>
        ) : (
          <span className="text-2xl text-muted-foreground" aria-hidden="true">—</span>
        )}
      </div>
    </div>
  );
}


/**
 * The page's one goal-tied block. With an active goal, it's a condensed
 * teaser — day count as a real progress bar, movement against baseline
 * (only once there's enough data behind it), next checkpoint — the full
 * checkpoint timeline and schedule already live on /focus/goal and aren't
 * repeated here. With none, it's a single plain info line: no button,
 * since setting a focus already has its own entry point (the dashboard's
 * Today's Focus card) and a second "set a focus" link here just duplicated
 * it. Calls useActiveGoal()/useGoalProgressSince() directly rather than
 * folding into useProgressStory, since a goal's baseline comparison is
 * intentionally fixed to since-the-goal-started and must not drift when
 * the range tabs above change.
 */
function GoalProgressSection() {
  const { t } = useTranslation('dashboard');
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
              ? t('focusGoal.active.better', { amount: movement })
              : t('focusGoal.active.harder', { amount: Math.abs(movement!) })}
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

/**
 * The headline card — a real radial meter instead of a bare number, with
 * the band/delta/streak/focus context and trend chart folded into the same
 * card so the page opens on one strong "how am I doing" read rather than a
 * stack of small facts.
 */
const fmtShort = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString(dateLanguage(), { day: 'numeric', month: 'short' });

/** One section card: a title, one plain line saying what it shows, then the content. */
function Section({ id, title, explain, children }: { id: string; title: string; explain: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6">
      <h2 id={id} className="font-display text-xl leading-tight text-foreground">{title}</h2>
      <p className="mt-1 text-[14px] leading-6 text-muted-foreground">{explain}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** The same card folded to its title, so the page opens on one chart and people unfold what they want. */
function FoldedSection({ id, title, explain, children }: { id: string; title: string; explain: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <details className="group rounded-2xl border border-border/70 bg-card">
        <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-6 [&::-webkit-details-marker]:hidden">
          <h2 id={id} className="font-display text-lg leading-tight text-foreground">{title}</h2>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="px-5 pb-5 sm:px-6 sm:pb-6">
          <p className="text-[14px] leading-6 text-muted-foreground">{explain}</p>
          <div className="mt-4">{children}</div>
        </div>
      </details>
    </section>
  );
}

function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-xl bg-muted/50 px-3 py-2.5">
      <p className="text-[12px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-display text-xl leading-tight tabular-nums text-foreground">{value}</p>
      {hint && <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Mood: one sentence on the change, and a chart with labelled axes. */
function MoodSection({ daily, sessionDates, rangeLabel }: { daily: DayPoint[]; sessionDates: string[]; rangeLabel: string }) {
  const say = useSay();
  const rated = daily.filter((d) => d.value != null) as (DayPoint & { value: number })[];
  let change: { text: string; tone: 'up' | 'down' | 'flat' } | null = null;
  if (rated.length >= 4) {
    const half = Math.floor(rated.length / 2);
    const first = rated.slice(0, half).reduce((x, d) => x + d.value, 0) / half;
    const last = rated.slice(half).reduce((x, d) => x + d.value, 0) / (rated.length - half);
    const diff = Math.round((last - first) * 10) / 10;
    change = Math.abs(diff) < 0.5
      ? { text: 'About the same as earlier', tone: 'flat' }
      : { text: say(diff > 0 ? 'Up {{number}} since earlier' : 'Down {{number}} since earlier', { number: Math.abs(diff) }), tone: diff > 0 ? 'up' : 'down' };
  }
  return (
    <Section id="mood-heading" title={say('Your mood')} explain="0 is very low, 10 is very good.">
      {change && (
        <p className={`mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold ${change.tone === 'up' ? 'bg-primary/10 text-primary' : change.tone === 'down' ? 'bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground'}`}>
          <span aria-hidden="true">{change.tone === 'up' ? '▲' : change.tone === 'down' ? '▼' : '●'}</span>{say(change.text)}
        </p>
      )}
      <MoodTrendChart daily={daily} sessionDates={sessionDates} />
    </Section>
  );
}

/** Your days: how often you checked in, how the days felt, and the best and hardest one. */
function DaysSection({ daily, sessionCount }: { daily: DayPoint[]; sessionCount: number }) {
  const say = useSay();
  const counted = daily.filter((d) => d.entries > 0);
  const rated = daily.filter((d) => d.value != null) as (DayPoint & { value: number })[];
  const best = rated.length ? rated.reduce((a, d) => (d.value > a.value ? d : a)) : null;
  const hardest = rated.length ? rated.reduce((a, d) => (d.value < a.value ? d : a)) : null;
  const avg = rated.length ? Math.round((rated.reduce((x, d) => x + d.value, 0) / rated.length) * 10) / 10 : null;
  const good = counted.filter((d) => d.state === 'steady').length;
  const okay = counted.filter((d) => d.state === 'mixed').length;
  const hard = counted.filter((d) => d.state === 'hard').length;
  return (
    <FoldedSection id="days-heading" title={say('Your days')} explain="Days you checked in, and how they felt.">
      <p className="text-[13px] text-muted-foreground">{say('Checked in')}</p>
      <p className="mt-1 font-display text-[28px] leading-none text-foreground">{`${counted.length} of ${daily.length}`}</p>
      <p className="mt-2 text-[14px] text-muted-foreground">
        {say('Good days')} {good} · {say('Okay days')} {okay} · {say('Hard days')} {hard}
      </p>
      {avg != null && best && hardest && (
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Stat label={say('Average')} value={<>{avg}<span className="text-xs text-muted-foreground"> /10</span></>} />
          <Stat label={say('Best day')} value={<>{best.value}<span className="text-xs text-muted-foreground"> /10</span></>} hint={fmtShort(best.date)} />
          <Stat label={say('Hardest day')} value={<>{hardest.value}<span className="text-xs text-muted-foreground"> /10</span></>} hint={fmtShort(hardest.date)} />
        </div>
      )}
      {sessionCount > 0 && <p className="mt-3 text-[13px] text-muted-foreground">{say('Therapy sessions in this time: {{number}}', { number: sessionCount })}</p>}
    </FoldedSection>
  );
}

/** Wellbeing score: one 0 to 100 number with its band and what it is made from. */
function ScoreSection({ score, previousScore, checkInCount, previousCheckInCount }: { score: number | null; previousScore: number | null; checkInCount: number; previousCheckInCount: number }) {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  const band = score != null ? bandFor100(score) : null;
  const delta = score != null && previousScore != null && checkInCount >= 3 && previousCheckInCount >= 3 ? score - previousScore : null;
  return (
    <FoldedSection id="score-heading" title={say('Wellbeing score')} explain="0 to 100, from your mood, stress, sleep and energy.">
      <div className="flex items-center gap-5">
        <div role="img" aria-label={score != null && band ? say('{{score}} out of 100, {{bandLabel}}', { score, bandLabel: bandLabel(t, band) }) : say('No score yet')}>
          <ScoreRing score={score} band={band} />
        </div>
        <div className="min-w-0 flex-1">
          {score == null || !band ? (
            <p className="text-[14px] text-muted-foreground">{say('Shows after 3 check-ins that include all the ratings.')}</p>
          ) : (
            <>
              <span className="inline-block rounded-full px-2.5 py-1 text-xs font-semibold" style={bandStyle(band)}>{bandLabel(t, band)}</span>
              {delta !== null && delta !== 0 && (
                <p className={`mt-2 text-[13px] font-semibold ${delta > 0 ? 'text-primary' : 'text-destructive'}`}>{delta > 0 ? '▲' : '▼'} {say('{{number}} from the time before', { number: Math.abs(delta) })}</p>
              )}
            </>
          )}
        </div>
      </div>
    </FoldedSection>
  );
}

const KIND_LABEL: Record<string, string> = { check_in: 'Check-in', journal: 'Journal', reflection: 'Reflection', evening_ritual: 'Evening', moment: 'Moment' };

/** Your words: the three most recent things you wrote, with where they came from. */
function WordsSection({ journey }: { journey: JourneyItem[] }) {
  const say = useSay();
  const items = journey.filter((e) => e.kind !== 'action' && e.detail.trim()).slice(0, 3);
  return (
    <FoldedSection
      id="words-heading"
      title={say('Your words')}
      explain="The last things you wrote."
    >
      {items.length === 0 ? (
        <p className="text-[14px] text-muted-foreground">{say('Nothing written yet. What you write in check-ins, Moments and your journal shows here.')}</p>
      ) : (
        <ul className="space-y-2.5">
          {items.map((e) => {
            const body = (
              <>
                <p className="line-clamp-3 break-words text-[15px] leading-6 text-foreground">{e.detail}</p>
                <p className="mt-1.5 text-[12px] text-muted-foreground">{KIND_LABEL[e.kind] ?? say('Entry')} · <time dateTime={e.date}>{fmtShort(e.date.slice(0, 10))}</time></p>
              </>
            );
            return (
              <li key={e.id}>
                {e.href ? (
                  <Link to={e.href} className="block rounded-xl border-l-[3px] border-forest/70 bg-muted/40 px-4 py-3 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{body}</Link>
                ) : (
                  <div className="rounded-xl border-l-[3px] border-forest/70 bg-muted/40 px-4 py-3">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <Link to="/history" className="mt-4 inline-block rounded text-sm font-medium text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest">{say('See all')}</Link>
    </FoldedSection>
  );
}

/** What changed: short sentences comparing this period with the one before. */
function ChangesSection({ changes }: { changes: ChangeItem[] }) {
  const say = useSay();
  if (changes.length === 0) return null;
  return (
    <FoldedSection id="changes-heading" title={say('What changed')} explain="Compared with the time before this one.">
      <ul className="space-y-2">
        {changes.map((m) => (
          <li key={m.key} className="flex items-start gap-2.5 text-[14px] text-foreground">
            <span aria-hidden className={`mt-0.5 ${m.direction === 'flat' ? 'text-muted-foreground' : m.good ? 'text-primary' : 'text-destructive'}`}>{m.direction === 'up' ? '▲' : m.direction === 'down' ? '▼' : '●'}</span>
            <span>{m.sentence}</span>
          </li>
        ))}
      </ul>
    </FoldedSection>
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

function SectionLabel({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="pb-1">
      <h2 className="font-display text-2xl leading-tight text-foreground">{title}</h2>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">{hint}</p>
    </div>
  );
}

export default function Growth() {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  usePageMeta({ title: 'Your Wellbeing | Theralink', description: 'How you have been, what is changing, and what seems to help.' });
  const [range, setRange] = useState<StoryRange>('30d');
  const { data, isLoading, isError, refetch } = useProgressStory(range);
  const { therapistClientId } = useLinkedTherapist();
  const ranges = getRanges(t);
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab');
  const tab: ProgressTab = PROGRESS_TABS.some(([k]) => k === rawTab) ? (rawTab as ProgressTab) : 'summary';
  const selectTab = (key: ProgressTab) => { const next = new URLSearchParams(params); next.set('tab', key); setParams(next, { replace: true }); };
  const [monthOpen, setMonthOpen] = useState(false);
  const openMonthInReview = () => {
    selectTab('more');
    setMonthOpen(true);
    requestAnimationFrame(() => document.getElementById('month-in-review')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const rangeLabel = ranges.find((item) => item.value === range)?.label.toLowerCase() ?? '';

  return <div className="min-h-screen bg-background pb-28 text-foreground md:pb-0">
    <DesktopShell><main className="w-full px-5 py-8 sm:px-6 lg:px-8"><div className="mx-auto max-w-7xl space-y-8 md:space-y-10">
      <PhotoHeader
        image={PROGRESS_HERO}
        title={t('growthPage.redesign.title', 'Progress')}
        subtitle={t('growthPage.redesign.subtitlePlain', 'How you have been, from your check-ins.')}
      >
        <div className="grid w-full max-w-md shrink-0 grid-cols-4 gap-1 rounded-full border border-border/70 bg-card p-1" role="group" aria-label={t('growthPage.timeRangeAriaLabel')}>{ranges.map((item) => <Button key={item.value} type="button" variant="ghost" aria-pressed={range === item.value} onClick={() => setRange(item.value)} className={`min-h-10 rounded-full px-2 py-1.5 text-xs font-medium ${range === item.value ? 'bg-forest text-forest-foreground shadow-sm hover:bg-forest hover:text-forest-foreground' : 'text-muted-foreground'}`}>{item.label}</Button>)}</div>
      </PhotoHeader>
      {isError && !data ? <LoadFailed onRetry={() => { void refetch(); }} /> : isLoading || !data ? <BrandLoader /> : !data.hasAnyCheckIn ? <EmptyProgressState /> : <>
        <ProgressTabs value={tab} onValueChange={selectTab}>

        <TabsContent value="summary" forceMount hidden={tab !== 'summary'} className="scroll-mt-20 space-y-4 motion-reduce:animate-none">
          <MoodSection daily={data.daily} sessionDates={data.sessionDates} rangeLabel={rangeLabel} />
          <div className="space-y-3">
          <DaysSection daily={data.daily} sessionCount={data.sessionDates.length} />
          <ScoreSection score={data.wellbeingScore} previousScore={data.previousWellbeingScore} checkInCount={data.checkInCount} previousCheckInCount={data.previousCheckInCount} />
          <ChangesSection changes={data.changes.filter((c) => !c.specific)} />
          <WordsSection journey={data.journey} />
          </div>
        </TabsContent>

        <TabsContent value="life" forceMount hidden={tab !== 'life'} className="scroll-mt-20 space-y-8 motion-reduce:animate-none">
          <SectionLabel title={say('Your life')} hint={say('Things you mention again and again in what you write.')} />
          <ProgressInsights data={data} />
        </TabsContent>

        <TabsContent value="checks" forceMount hidden={tab !== 'checks'} className="scroll-mt-20 space-y-8 motion-reduce:animate-none">
          <SectionLabel title={say('Check-ups and focus')} hint={say('Your check-up results and the goal you are working on.')} />
          <AssessmentProgressCard />
          <GoalProgressSection />
        </TabsContent>

        <TabsContent value="steady" forceMount hidden={tab !== 'steady'} className="scroll-mt-20 space-y-8 motion-reduce:animate-none">
          <SectionLabel title={say('Sleep and hard days')} hint={say('How sleep affects your mood, and how you bounce back.')} />
          <MirrorCard />
          <HowYouCopeCard daily={data.daily} />
        </TabsContent>

        <TabsContent value="more" forceMount hidden={tab !== 'more'} className="scroll-mt-20 space-y-8 motion-reduce:animate-none">
          <SectionLabel title={say('Share and look back')} hint={say('Send a summary to your therapist or doctor, or look back over your month.')} />
          <details id="month-in-review" open={monthOpen} onToggle={(e) => setMonthOpen((e.currentTarget as HTMLDetailsElement).open)} className="group scroll-mt-20 rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-lg text-foreground">
              {t('progress.monthInReview.seeSection')}
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="mt-4">
              <MonthInReview />
            </div>
          </details>
          <ShareWithTherapistCard therapistLinkId={therapistClientId} summary={data.summary} />
          <PrintSummaryButton summary={data.summary} score={data.wellbeingScore} />
          <LookBackLinks />
          <PrivacyNote />
        </TabsContent>
        </ProgressTabs>
      </>}
      {!isLoading && data && !data.hasAnyCheckIn && <LookBackLinks />}
    </div></main></DesktopShell><MobileBottomNav />
  </div>;
}

function ProgressInsights(_props: { data: unknown }) {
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
