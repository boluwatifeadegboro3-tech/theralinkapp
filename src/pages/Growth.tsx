import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { CheckCircle2, Circle, Play, ChevronDown, Flame, Target } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { NextSessionPill } from '@/components/client';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useProgressStory, useCheckInStreak, STORY_RANGE_DAYS, STREAK_MILESTONES, type StoryRange, type DayPoint, type ChangeItem, type PatternItem, type HelpItem, type CarryingTrendItem } from '@/hooks/useProgressStory';
import { EmptyProgressState } from '@/components/growth/EmptyProgressState';
import { MoodTrendChart } from '@/components/growth/MoodTrendChart';
import { MonthInReview } from '@/components/growth/MonthInReview';
import { ShareWithTherapistCard } from '@/components/growth/ShareWithTherapistCard';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { format } from '@/lib/dateFormat';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { useActiveGoal, goalAreaLabel, daysBetween } from '@/hooks/useWellbeingGoal';
import { useWellbeingAreas, type AreaKey } from '@/hooks/useWellbeingAreas';

const getRanges = (t: TFunction): { value: StoryRange; label: string }[] => [
  { value: '7d', label: t('growthPage.ranges.7d') }, { value: '30d', label: t('growthPage.ranges.30d') },
  { value: '90d', label: t('growthPage.ranges.90d') }, { value: '1y', label: t('growthPage.ranges.1y') },
];

const RHYTHM_STYLES: Record<DayPoint['state'], string> = { steady: 'bg-emerald-600', mixed: 'bg-amber-400', hard: 'bg-destructive', activity: 'bg-muted-foreground/45', empty: 'border border-border' };
const getRhythmLabels = (t: TFunction): Record<DayPoint['state'], string> => ({
  steady: t('growthPage.rhythmLabels.steady'),
  mixed: t('growthPage.rhythmLabels.mixed'),
  hard: t('growthPage.rhythmLabels.hard'),
  activity: t('growthPage.rhythmLabels.activity'),
  empty: t('growthPage.rhythmLabels.empty'),
});

function Rhythm({ daily, totalDays }: { daily: DayPoint[]; totalDays: number }) {
  const { t } = useTranslation('dashboard');
  const rhythmLabels = getRhythmLabels(t);
  const truncated = daily.length > 42;
  const days = useMemo(() => truncated ? daily.slice(-42) : daily, [daily, truncated]);
  const startLabel = days.length ? format(new Date(`${days[0].date}T00:00:00`), 'MMM d') : '';

  return (
    <div className="mt-6 rounded-lg border border-border bg-card p-4">
      <div className="flex flex-wrap gap-1" role="img" aria-label={t('growthPage.rhythmAriaLabel', { start: startLabel })}>
        {days.map((day, index) => (
          <span
            key={day.date}
            title={`${day.date}: ${rhythmLabels[day.state]}`}
            aria-label={`${day.date}: ${rhythmLabels[day.state]}`}
            className={`h-3.5 w-3.5 rounded-[3px] ${RHYTHM_STYLES[day.state]} ${index === days.length - 1 ? 'ring-2 ring-offset-2 ring-offset-card ring-foreground' : ''}`}
          />
        ))}
      </div>
      {truncated && <p className="mt-3 text-[11px] text-muted-foreground">{t('growthPage.rhythmTruncatedNote', { shown: days.length, total: totalDays })}</p>}
      <div className="mt-3 flex flex-wrap gap-3 border-t border-border pt-3 text-[11px] text-muted-foreground">
        <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-emerald-600" />{t('growthPage.legend.goodDay')}</span>
        <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-amber-400" />{t('growthPage.legend.mixedDay')}</span>
        <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-destructive" />{t('growthPage.legend.hardDay')}</span>
        <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-muted-foreground/45" />{t('growthPage.legend.savedNoMood')}</span>
      </div>
    </div>
  );
}

function ChangeRow({ item }: { item: ChangeItem }) {
  const { t } = useTranslation('dashboard');
  return <div className="flex gap-3 border-t border-border py-3.5 first:border-0"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.direction === 'flat' ? 'bg-muted-foreground' : item.good ? 'bg-primary' : 'bg-destructive'}`} /><div><p className="text-sm leading-6">{item.sentence}</p><p className="text-xs text-muted-foreground">{item.direction === 'flat' ? t('growthPage.changeStatus.flat') : item.good ? t('growthPage.changeStatus.good') : t('growthPage.changeStatus.worth')}</p></div></div>;
}

const PATTERN_DOT: Record<PatternItem['signal'], string> = {
  notice: 'bg-amber-500',
  steady: 'bg-primary',
  early: 'border border-muted-foreground bg-transparent',
};
const GOING_WELL_DOT: Record<PatternItem['signal'], string> = {
  notice: 'bg-emerald-600',
  steady: 'bg-emerald-600',
  early: 'border border-emerald-600/60 bg-transparent',
};

/**
 * Patterns and What's going well reuse the same card/list — differentiated
 * only by a `tone`, not a separate component, since the only real
 * difference is which bucket a tag landed in (POSITIVE_TAGS). The tone
 * gives each a distinct accent (neutral/amber vs. emerald) so the two
 * sections don't read as an identical duplicate pair.
 */
function PatternCard({ item, tone = 'pattern' }: { item: PatternItem; tone?: 'pattern' | 'positive' }) {
  const { t } = useTranslation('dashboard');
  const [expanded, setExpanded] = useState(false);
  const canExpand = item.occurredOn.length > 0;
  const dot = tone === 'positive' ? GOING_WELL_DOT[item.signal] : PATTERN_DOT[item.signal];

  return (
    <div className={`rounded-lg border p-4 ${tone === 'positive' ? 'border-emerald-600/20 bg-emerald-600/[0.04]' : 'border-border bg-card'}`}>
      <button
        type="button"
        onClick={() => canExpand && setExpanded((value) => !value)}
        aria-expanded={canExpand ? expanded : undefined}
        className={`flex w-full items-center gap-2.5 text-left ${canExpand ? 'cursor-pointer' : 'cursor-default'}`}
      >
        <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
        <p className="flex-1 font-medium capitalize">{item.label}</p>
        <span className="shrink-0 text-xs text-muted-foreground">{t('growthPage.timesCount', { count: item.count })}</span>
        {canExpand && <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />}
      </button>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.why}</p>
      {expanded && canExpand && (
        <div className="mt-3 border-t border-border pt-3">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">{t('growthPage.mentionedOn')}</p>
          <p className="mt-1.5 flex flex-wrap gap-x-1.5 gap-y-1 text-xs leading-5 text-foreground">
            {item.occurredOn.map((occurrence, index) => (
              <span key={`${occurrence.date}-${index}`}>
                {occurrence.href ? (
                  <Link to={occurrence.href} className="underline decoration-dotted underline-offset-2 hover:text-primary">
                    {occurrence.date}
                  </Link>
                ) : occurrence.date}
                {index < item.occurredOn.length - 1 && <span className="text-muted-foreground"> · </span>}
              </span>
            ))}
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Caps the always-visible list to a handful of cards and collapses the rest
 * into one compact row — several tags tied at the same minimum count would
 * otherwise read as a wall of near-identical boilerplate sentences.
 */
function PatternList({ items, maxVisible = 3, tone = 'pattern' }: { items: PatternItem[]; maxVisible?: number; tone?: 'pattern' | 'positive' }) {
  const { t } = useTranslation('dashboard');
  const [showAll, setShowAll] = useState(false);
  const rest = items.slice(maxVisible);
  const visible = showAll ? items : items.slice(0, maxVisible);

  return (
    <div className="mt-5 space-y-3">
      {visible.map((item) => <PatternCard key={item.label} item={item} tone={tone} />)}
      {!showAll && rest.length > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="flex w-full items-center justify-between gap-3 rounded-lg border border-dashed border-border px-4 py-3 text-left text-sm text-muted-foreground hover:border-foreground/30"
        >
          <span>{t('growthPage.seeMorePatterns', { count: rest.length, labels: rest.map((item) => item.label).join(', ') })}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function CarryingTrendRow({ item }: { item: CarryingTrendItem }) {
  const dot = item.trend === 'easing' ? 'bg-emerald-600' : item.trend === 'harder' ? 'bg-destructive' : 'bg-muted-foreground/45';
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center gap-2.5">
        <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
        <p className="flex-1 font-medium capitalize">{item.label}</p>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.sentence}</p>
    </div>
  );
}

function HelpRow({ item }: { item: HelpItem }) {
  const { t } = useTranslation('dashboard');
  return (
    <div className="py-4">
      <div className="flex gap-3">
        {item.status === 'helped before' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />}
        <div>
          <p className="text-sm font-medium">{item.label}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.sentence}</p>
        </div>
      </div>
      {item.href && (
        <Link to={item.href} className="ml-7 mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
          <Play className="h-3 w-3" aria-hidden="true" fill="currentColor" />{t('growthPage.doItNow')}
        </Link>
      )}
    </div>
  );
}

/** One plain answer: what's happening, what helps, what to do next. Built only from logged data. */
function AtAGlance({ summary, helps, checkInCount }: { summary: string; helps: HelpItem[]; checkInCount: number }) {
  const { t } = useTranslation('dashboard');
  const helped = helps.find((h) => h.status === 'helped before');
  const retry = helps.find((h) => h.status === 'worth trying again' && h.href);
  const next = helped?.href
    ? { label: t('growthPage.atAGlance.doItAgain', { label: helped.label }), href: helped.href }
    : retry
      ? { label: t('growthPage.atAGlance.tryItAgain', { label: retry.label }), href: retry.href! }
      : { label: t('growthPage.atAGlance.doACheckIn'), href: '/check-in' };
  const rows: [string, string][] = [
    [t('growthPage.atAGlance.whatsHappening'), summary],
    [t('growthPage.atAGlance.whatHelpsYou'), helped ? helped.sentence : checkInCount < 3 ? t('growthPage.atAGlance.notEnoughYet') : t('growthPage.atAGlance.nothingStandsOut')],
  ];
  return <section className="rounded-xl border border-border bg-card p-5 space-y-4">
    {rows.map(([title, body]) => <div key={title}><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</p><p className="mt-1 text-[15px] leading-6">{body}</p></div>)}
    <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t('growthPage.atAGlance.whatToDoNext')}</p>
      <Link to={next.href} className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"><Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />{next.label}</Link></div>
  </section>;
}

/**
 * A live current-streak indicator (consecutive days with a check-in,
 * ending today or yesterday) — previously the only streak on this page
 * was MonthInReview's bestStreak, a decorative figure for the last full
 * calendar month, not the number that actually answers "am I still on a
 * streak right now."
 */
function StreakStrip() {
  const { t } = useTranslation('dashboard');
  const { data: streak } = useCheckInStreak();
  if (!streak) return null;

  if (streak.current === 0) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
        <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{t('growthPage.streak.none')}</span>
      </div>
    );
  }

  const isMilestone = STREAK_MILESTONES.includes(streak.current);
  return (
    <div className={`flex items-center gap-3 rounded-xl px-4 py-3 ${isMilestone ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-cream' : 'border border-border bg-card'}`}>
      <Flame className={`h-5 w-5 shrink-0 ${isMilestone ? 'fill-current' : 'text-orange-500'}`} aria-hidden="true" />
      <div className="flex-1">
        <p className="text-sm font-semibold">{t('growthPage.streak.days', { count: streak.current })}</p>
        {streak.nextMilestone != null && (
          <p className={`text-xs ${isMilestone ? 'text-cream/85' : 'text-muted-foreground'}`}>
            {t('growthPage.streak.nextMilestone', { count: streak.nextMilestone - streak.current, milestone: streak.nextMilestone })}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * The forward-looking piece this page was missing entirely: progress
 * toward a goal the user actually set (useWellbeingGoal), not just a
 * description of mood/patterns. A fuller version with the review flow
 * already exists at /focus/goal — this is a compact pointer to it, not a
 * duplicate of its logic.
 */
function FocusProgressCard() {
  const { t } = useTranslation('dashboard');
  const { data: goal, isLoading } = useActiveGoal();
  const { data: areas } = useWellbeingAreas('30d');

  if (isLoading) return null;

  if (!goal) {
    return (
      <Link to="/focus/new" className="block rounded-xl border border-dashed border-border bg-card/50 p-5 hover:border-foreground/30">
        <div className="flex items-center gap-2.5">
          <Target className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-semibold">{t('growthPage.focus.noneTitle')}</p>
        </div>
        <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{t('growthPage.focus.noneBody')}</p>
      </Link>
    );
  }

  const current = areas?.byKey[goal.area_key as AreaKey]?.current ?? null;
  const dayNumber = Math.max(1, daysBetween(goal.started_on, new Date().toISOString().slice(0, 10)) + 1);
  const daysLeft = Math.max(0, daysBetween(new Date().toISOString().slice(0, 10), goal.ends_on));
  const movement = current != null && goal.baseline_value != null ? Math.round((current - Number(goal.baseline_value)) * 10) / 10 : null;

  return (
    <Link to="/focus/goal" className="block rounded-xl border border-primary/20 bg-primary/[0.03] p-5 hover:border-primary/40">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Target className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">{t('focusGoal.active.dayOf', { day: dayNumber, total: goal.timeframe_days })}</p>
        </div>
        <span className="shrink-0 text-xs text-muted-foreground">{daysLeft === 0 ? t('focusGoal.active.timeframeUp') : t('focusGoal.active.daysToGo', { count: daysLeft })}</span>
      </div>
      <p className="mt-2 text-[15px] font-medium leading-6">{goal.statement}</p>
      {movement != null ? (
        <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
          {Math.abs(movement) < 0.5
            ? t('focusGoal.active.aboutTheSame')
            : movement > 0 ? t('focusGoal.active.better', { amount: movement }) : t('focusGoal.active.harder', { amount: Math.abs(movement) })}
          {' · '}{goalAreaLabel(t, goal.area_key)}
        </p>
      ) : (
        <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{t('focusGoal.active.notEnoughToCompare')}</p>
      )}
    </Link>
  );
}

/**
 * The headline "see your progress" visual: the wellbeing score for the
 * selected range alongside a real trend line of mood over the same period —
 * previously the only trend-like visual on this page was a grid of colored
 * squares (Rhythm, further down), which reads as activity/cadence, not an
 * actual readable trend.
 */
function WellbeingScoreCard({ score, previousScore, rangeLabel, daily }: { score: number | null; previousScore: number | null; rangeLabel: string; daily: DayPoint[] }) {
  const { t } = useTranslation('dashboard');
  const delta = score != null && previousScore != null ? score - previousScore : null;
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t('growthPage.scoreCard.title')}</p>
      {score == null ? (
        <p className="mt-3 text-sm text-muted-foreground">{t('growthPage.scoreCard.notEnoughData')}</p>
      ) : (
        <>
          <div className="mt-2 flex items-baseline gap-3">
            <span className="font-display text-4xl">{score}</span>
            {delta !== null && delta !== 0 && (
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${delta > 0 ? 'bg-emerald-600/15 text-emerald-700' : 'bg-destructive/10 text-destructive'}`}>
                {delta > 0 ? '▲' : '▼'} {Math.abs(delta)} {t('growthPage.scoreCard.vsPrevious', { range: rangeLabel })}
              </span>
            )}
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">{t('growthPage.scoreCard.description')}</p>
        </>
      )}
      <div className="mt-5">
        <p className="mb-2 text-xs font-medium text-muted-foreground">{t('growthPage.moodTrend.title')}</p>
        <MoodTrendChart daily={daily} />
      </div>
    </div>
  );
}

export default function Growth() {
  const { t } = useTranslation('dashboard');
  usePageMeta({ title: 'Your Wellbeing | Theralink', description: 'How you have been, what is changing, and what seems to help.' });
  const [range, setRange] = useState<StoryRange>('30d');
  const { data, isLoading } = useProgressStory(range);
  const { therapistClientId } = useLinkedTherapist();
  const ranges = getRanges(t);
  const rangeLabel = ranges.find((item) => item.value === range)?.label.toLowerCase() ?? '';

  return <div className="min-h-screen bg-background pb-28 text-foreground md:pb-0">
    <PageHeader title="Progress" />
    <DesktopShell><main className="w-full px-4 py-6 lg:px-0"><div className="mx-auto max-w-3xl lg:mx-0 space-y-10">
      <NextSessionPill className="w-full" />
      <div><p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{t('growthPage.eyebrow')}</p><h1 className="mt-2 font-display text-3xl">{t('growthPage.title')}</h1><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{t('growthPage.intro')}</p></div>
      <div className="grid grid-cols-4 gap-1 rounded-lg bg-muted p-1" role="tablist" aria-label={t('growthPage.timeRangeAriaLabel')}>{ranges.map((item) => <button key={item.value} type="button" role="tab" aria-selected={range === item.value} onClick={() => setRange(item.value)} className={`rounded-md px-2 py-2 text-xs font-medium ${range === item.value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>{item.label}</button>)}</div>
      {isLoading || !data ? <div className="space-y-3">{[0,1,2].map((item) => <div key={item} className="h-28 animate-pulse rounded-lg bg-muted" />)}</div> : !data.hasAnyCheckIn ? <EmptyProgressState /> : <>
        <WellbeingScoreCard score={data.wellbeingScore} previousScore={data.previousWellbeingScore} rangeLabel={rangeLabel} daily={data.daily} />
        <StreakStrip />
        <FocusProgressCard />
        <AtAGlance summary={data.summary} helps={data.helps} checkInCount={data.checkInCount} />
        <ShareWithTherapistCard therapistLinkId={therapistClientId} summary={data.summary} />
        <section>
          <p className="text-xs font-medium text-muted-foreground">{t('growthPage.carrying.title')}</p>
          {data.carryingTrends.length > 0
            ? <div className="mt-4 space-y-3">{data.carryingTrends.map((item) => <CarryingTrendRow key={item.id} item={item} />)}</div>
            : <Learning text={t('growthPage.learning.carrying')} />}
        </section>
        <section className="border-b border-border pb-9"><p className="text-xs font-medium text-muted-foreground">{t('growthPage.lastPeriod', { range: rangeLabel })}</p><Rhythm daily={data.daily} totalDays={STORY_RANGE_DAYS[range]} /><p className="mt-4 text-xs text-muted-foreground">{data.checkInCount === 1 ? t('growthPage.savedEntry', { count: data.checkInCount }) : t('growthPage.savedEntries', { count: data.checkInCount })}</p></section>

        <section><SectionHeading number="01" title={t('growthPage.sections.changesTitle')} subtitle={t('growthPage.sections.changesSubtitle')} />{data.changes.length ? <div className="mt-4 border-y border-border">{data.changes.map((item) => <ChangeRow key={item.key} item={item} />)}</div> : <Learning text={t('growthPage.learning.changes')} />}</section>

        <section>
          <SectionHeading number="02" title={t('growthPage.sections.patternsTitle')} subtitle={t('growthPage.sections.patternsSubtitle')} />
          {data.patterns.length ? <>
            <PatternList items={data.patterns} tone="pattern" />
            <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-muted-foreground">
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-amber-500" />{t('growthPage.legend.worthNoticing')}</span>
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-primary" />{t('growthPage.legend.recurring')}</span>
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full border border-muted-foreground" />{t('growthPage.legend.earlyWatching')}</span>
            </div>
          </> : <Learning text={t('growthPage.learning.patterns')} />}
        </section>

        <section>
          <SectionHeading number="03" title={t('growthPage.sections.goingWellTitle')} subtitle={t('growthPage.sections.goingWellSubtitle')} tone="positive" />
          {data.goingWell.length ? <>
            <PatternList items={data.goingWell} tone="positive" />
            <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-muted-foreground">
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-emerald-600" />{t('growthPage.legend.goingWellShowingUp')}</span>
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full border border-emerald-600/60" />{t('growthPage.legend.earlyWatching')}</span>
            </div>
          </> : <Learning text={t('growthPage.learning.goingWell')} />}
        </section>

        <section>
          <SectionHeading number="04" title={t('growthPage.sections.helpsTitle')} subtitle={t('growthPage.sections.helpsSubtitle')} />
          {data.helps.length ? <div className="mt-5 divide-y divide-border border-y border-border">{data.helps.map((item) => <HelpRow key={item.label} item={item} />)}</div> : <Learning text={t('growthPage.learning.helps')} />}
        </section>


        <MonthInReview /><PrivacyNote />
      </>}
    </div></main></DesktopShell><MobileBottomNav />
  </div>;
}

function SectionHeading({ number, title, subtitle, tone = 'pattern' }: { number: string; title: string; subtitle: string; tone?: 'pattern' | 'positive' }) { return <div className="grid grid-cols-[32px_1fr] gap-3"><p className={`pt-1 text-xs ${tone === 'positive' ? 'text-emerald-600' : 'text-muted-foreground'}`}>{number}</p><div><h2 className="font-display text-2xl">{title}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{subtitle}</p></div></div>; }
function Learning({ text }: { text: string }) { return <p className="mt-4 rounded-lg border border-dashed border-border px-4 py-4 text-sm leading-6 text-muted-foreground">{text}</p>; }
