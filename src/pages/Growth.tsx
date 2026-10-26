import { useState } from 'react';
import { format } from '@/lib/dateFormat';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { CheckCircle2, Circle, Play, ChevronDown, Flame, Target, Repeat, TrendingUp, TrendingDown, Minus, type LucideIcon } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { useRealLifeInsights, isGenericLabel, type RealLifeItem } from '@/hooks/useRealLifeInsights';
import { PageHeader } from '@/components/layout/PageHeader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { NextSessionPill } from '@/components/client';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useProgressStory, useCheckInStreak, STREAK_MILESTONES, type StoryRange, type DayPoint, type ChangeItem, type PatternItem, type HelpItem, type CarryingTrendItem, type HabitImpactItem } from '@/hooks/useProgressStory';
import { EmptyProgressState } from '@/components/growth/EmptyProgressState';
import { MoodTrendChart } from '@/components/growth/MoodTrendChart';
import { MonthInReview } from '@/components/growth/MonthInReview';
import { KeepsShowingUp, WhatHelps } from '@/components/growth/InsightSections';
import { ShareWithTherapistCard } from '@/components/growth/ShareWithTherapistCard';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { useActiveGoal, useGoalProgressSince, daysBetween, goalAreaLabel, goalMovement, nextCheckpoint } from '@/hooks/useWellbeingGoal';
import { bandFor100, bandLabel, bandLegend100, bandStyle, type WellbeingBand } from '@/lib/wellbeingBands';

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
  gettingBy: '#d97706',
  struggling: 'hsl(var(--destructive))',
};

function ScoreRing({ score, band }: { score: number | null; band: WellbeingBand | null }) {
  const size = 132;
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = score != null ? Math.max(0, Math.min(100, score)) / 100 : 0;
  const offset = circumference * (1 - pct);
  const color = band ? RING_STROKE[band] : 'hsl(var(--muted-foreground) / 0.25)';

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

const CHANGE_ICON: Record<ChangeItem['direction'], LucideIcon> = { up: TrendingUp, down: TrendingDown, flat: Minus };

function ChangeRow({ item }: { item: ChangeItem }) {
  const { t } = useTranslation('dashboard');
  const Icon = CHANGE_ICON[item.direction];
  const badgeClass = item.direction === 'flat' ? 'bg-muted text-muted-foreground' : item.good ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive';
  return (
    <div className="flex gap-3 border-t border-border py-3.5 first:border-0">
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${badgeClass}`}>
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm leading-6">{item.sentence}</p>
        <p className="text-xs text-muted-foreground">{item.direction === 'flat' ? t('growthPage.changeStatus.flat') : item.good ? t('growthPage.changeStatus.good') : t('growthPage.changeStatus.worth')}</p>
      </div>
    </div>
  );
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

function PatternCard({ item, tone = 'pattern' }: { item: PatternItem; tone?: 'pattern' | 'positive' }) {
  const { t } = useTranslation('dashboard');
  const [expanded, setExpanded] = useState(false);
  const canExpand = item.occurredOn.length > 0;
  const dot = tone === 'positive' ? GOING_WELL_DOT[item.signal] : PATTERN_DOT[item.signal];

  return (
    <div className={`rounded-xl border p-4 ${tone === 'positive' ? 'border-emerald-600/20 bg-emerald-600/[0.04]' : 'border-border bg-background'}`}>
      <button
        type="button"
        onClick={() => canExpand && setExpanded((value) => !value)}
        aria-expanded={canExpand ? expanded : undefined}
        className={`flex w-full items-center gap-3 text-left ${canExpand ? 'cursor-pointer' : 'cursor-default'}`}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted">
          <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
        </span>
        <p className="flex-1 font-medium capitalize">{item.label}</p>
        <span className="shrink-0 text-xs text-muted-foreground">{t('growthPage.timesCount', { count: item.count })}</span>
        {canExpand && <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />}
      </button>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.why}</p>
      {expanded && canExpand && (
        <div className="mt-3 space-y-3 border-t border-border pt-3">
          {item.relatedTo.length > 0 && (
            <p className="text-xs leading-5 text-muted-foreground">
              {t('growthPage.oftenComesUpWith', { labels: item.relatedTo.join(', ') })}
            </p>
          )}
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">{t('growthPage.mentionedOn')}</p>
          {item.occurredOn.map((occurrence, index) => (
            <div key={`${occurrence.date}-${index}`}>
              <p className="text-xs font-semibold text-foreground">
                {occurrence.href ? (
                  <Link to={occurrence.href} className="underline decoration-dotted underline-offset-2 hover:text-primary">
                    {occurrence.date}
                  </Link>
                ) : occurrence.date}
              </p>
              {occurrence.note && <p className="mt-0.5 text-xs leading-5 italic text-muted-foreground">&ldquo;{occurrence.note}&rdquo;</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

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
          className="flex w-full items-center justify-between gap-3 rounded-xl border border-dashed border-border px-4 py-3 text-left text-sm text-muted-foreground hover:border-foreground/30"
        >
          <span>{t('growthPage.seeMorePatterns', { count: rest.length, labels: rest.map((item) => item.label).join(', ') })}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function CarryingTrendRow({ item }: { item: CarryingTrendItem }) {
  const badgeClass = item.trend === 'easing' ? 'bg-primary/10 text-primary' : item.trend === 'harder' ? 'bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground';
  const Icon = item.trend === 'easing' ? TrendingUp : item.trend === 'harder' ? TrendingDown : item.trend === 'new' ? TheralinkMark : Minus;
  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <div className="flex items-center gap-3">
        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${badgeClass}`}>
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <p className="flex-1 font-medium capitalize">{item.label}</p>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.sentence}</p>
    </div>
  );
}

function HabitImpactRow({ item }: { item: HabitImpactItem }) {
  return (
    <div className="rounded-xl border border-primary/20 bg-primary/[0.03] p-4">
      <div className="flex items-center gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <p className="flex-1 font-medium capitalize">{item.label}</p>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.sentence}</p>
    </div>
  );
}

function CardHeader({ title, subtitle, icon: Icon }: { title: string; subtitle?: string; icon?: LucideIcon }) {
  return (
    <div className="flex items-start gap-2.5">
      {Icon && (
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0">
        <h2 className="font-display text-xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm leading-6 text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
  );
}

const EXPLORING_VISIBLE = 3;


function RealLifeList({ items, title = 'From your real life' }: { items: RealLifeItem[] | undefined; title?: string }) {
  const list = (items ?? []).filter((item) => !isGenericLabel(item.label));
  if (!list.length) return null;
  return (
    <div className="mt-4">
      <p className="text-[10.5px] font-semibold uppercase tracking-wider text-primary">{title}</p>
      <ul className="mt-2.5 space-y-3">
        {list.map((item) => (
          <li key={item.label} className="rounded-xl border border-primary/20 bg-primary/[0.04] p-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-foreground">{item.label}</span>
              <span className="rounded-full bg-card px-2 py-0.5 text-[10px] font-medium text-muted-foreground">{item.kind === 'theralink' ? 'In Theralink' : 'In your life'}</span>
            </div>
            <p className="mt-1.5 leading-6 text-foreground/85">{item.sentence}</p>
            {item.quote && <p className="mt-2 border-l-2 border-primary/30 pl-3 text-xs italic leading-5 text-muted-foreground">&ldquo;{item.quote}&rdquo;</p>}
            {item.noticed && (
              <p className="mt-2 rounded-lg bg-card px-3 py-2 text-xs leading-5 text-foreground/80">
                <span className="font-semibold text-primary">You may not have noticed: </span>{item.noticed}
              </p>
            )}
            <p className="mt-2 text-[11px] text-muted-foreground">Came up {item.mentions} times · {item.dates.slice(0, 4).map((d) => format(new Date(d), 'd MMM')).join(', ')}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Generic category cards only show when nothing real-life is available yet. */
const withoutGeneric = (items: PatternItem[]) => items.filter((item) => !isGenericLabel(item.label));

function HelpsCard({ helps }: { helps: HelpItem[] }) {
  const real = useRealLifeInsights();
  const { t } = useTranslation('dashboard');
  const [showAllExploring, setShowAllExploring] = useState(false);
  const proven = helps.filter((item) => item.status === 'helped before');
  const allExploring = helps.filter((item) => item.status !== 'helped before');
  const exploring = showAllExploring ? allExploring : allExploring.slice(0, EXPLORING_VISIBLE);
  const exploringRest = allExploring.length - exploring.length;
  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
      <CardHeader title={t('growthPage.sections.helpsTitle')} subtitle={t('growthPage.sections.helpsSubtitle')} icon={TheralinkMark} />
      <RealLifeList items={real.data?.helps} title="What helped in your life and in Theralink" />
      {helps.length ? (
        <div className="mt-4 space-y-5">
          {proven.length > 0 && (
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-primary">{t('growthPage.helpsGroups.proven')}</p>
              <div className="mt-2.5 space-y-2.5">{proven.map((item) => <HelpRow key={item.label} item={item} />)}</div>
            </div>
          )}
          {allExploring.length > 0 && (
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">{t('growthPage.helpsGroups.exploring')}</p>
              <div className="mt-2.5 space-y-2">{exploring.map((item) => <HelpRow key={item.label} item={item} />)}</div>
              {!showAllExploring && exploringRest > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAllExploring(true)}
                  className="mt-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  {t('growthPage.showMoreExploring', { count: exploringRest })}
                </button>
              )}
            </div>
          )}
        </div>
      ) : <Learning text={t('growthPage.learning.helps')} />}
    </div>
  );
}

/**
 * One tabbed card for everything the check-in history itself surfaces —
 * recurring patterns, what's going well, and what's trending differently —
 * instead of three separate cards each repeating their own header chrome
 * and legend. What's changing's "Carrying" sub-section lives inside its
 * tab rather than as a nested card-within-a-card.
 */
function PatternsTabsCard({ patterns: rawPatterns, goingWell: rawGoingWell, changes, carryingTrends, habitImpacts }: { patterns: PatternItem[]; goingWell: PatternItem[]; changes: ChangeItem[]; carryingTrends: CarryingTrendItem[]; habitImpacts: HabitImpactItem[] }) {
  const { t } = useTranslation('dashboard');
  const [tab, setTab] = useState<'patterns' | 'goingWell' | 'changing'>('patterns');
  const real = useRealLifeInsights();
  const patterns = withoutGeneric(rawPatterns);
  const goingWell = withoutGeneric(rawGoingWell);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
      <CardHeader title={t('growthPage.sections.combinedPatternsTitle')} icon={Repeat} />
      <div className="mt-3 grid grid-cols-3 gap-1 rounded-lg bg-muted p-1" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'patterns'} onClick={() => setTab('patterns')} className={`rounded-md px-2 py-2 text-xs font-semibold ${tab === 'patterns' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>{t('growthPage.tabs.patterns')}</button>
        <button type="button" role="tab" aria-selected={tab === 'goingWell'} onClick={() => setTab('goingWell')} className={`rounded-md px-2 py-2 text-xs font-semibold ${tab === 'goingWell' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>{t('growthPage.tabs.goingWell')}</button>
        <button type="button" role="tab" aria-selected={tab === 'changing'} onClick={() => setTab('changing')} className={`rounded-md px-2 py-2 text-xs font-semibold ${tab === 'changing' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>{t('growthPage.tabs.changing')}</button>
      </div>

      {tab === 'patterns' && (
        <>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">{t('growthPage.sections.patternsSubtitle')}</p>
          <RealLifeList items={real.data?.patterns} />
          {patterns.length ? <>
            <PatternList items={patterns} tone="pattern" />
            <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-muted-foreground">
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-amber-500" />{t('growthPage.legend.worthNoticing')}</span>
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-primary" />{t('growthPage.legend.recurring')}</span>
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full border border-muted-foreground" />{t('growthPage.legend.earlyWatching')}</span>
            </div>
          </> : <Learning text={t('growthPage.learning.patterns')} />}
        </>
      )}

      {tab === 'goingWell' && (
        <>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">{t('growthPage.sections.goingWellSubtitle')}</p>
          <RealLifeList items={real.data?.goingWell} />
          {goingWell.length ? <>
            <PatternList items={goingWell} tone="positive" />
            <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-muted-foreground">
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-emerald-600" />{t('growthPage.legend.goingWellShowingUp')}</span>
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full border border-emerald-600/60" />{t('growthPage.legend.earlyWatching')}</span>
            </div>
          </> : <Learning text={t('growthPage.learning.goingWell')} />}
        </>
      )}

      {tab === 'changing' && (
        <>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">{t('growthPage.sections.changesSubtitle')}</p>
          <RealLifeList items={real.data?.changing} />
          {changes.length === 0 && carryingTrends.length === 0 && habitImpacts.length === 0 ? (real.data?.changing?.length ? null :
            <Learning text={t('growthPage.learning.changingEmpty')} />
          ) : (
            <>
              {changes.length ? <div className="mt-2 border-y border-border">{changes.map((item) => <ChangeRow key={item.key} item={item} />)}</div> : <Learning text={t('growthPage.learning.changes')} />}
              <div className="mt-5 border-t border-border pt-4">
                <p className="text-xs font-medium text-muted-foreground">{t('growthPage.carrying.title')}</p>
                {carryingTrends.length > 0
                  ? <div className="mt-3 space-y-3">{carryingTrends.map((item) => <CarryingTrendRow key={item.id} item={item} />)}</div>
                  : <Learning text={t('growthPage.learning.carrying')} />}
              </div>
              {habitImpacts.length > 0 && (
                <div className="mt-5 border-t border-border pt-4">
                  <p className="text-xs font-medium text-muted-foreground">{t('growthPage.habitImpact.title')}</p>
                  <div className="mt-3 space-y-3">{habitImpacts.map((item) => <HabitImpactRow key={item.id} item={item} />)}</div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

function HelpRow({ item }: { item: HelpItem }) {
  const { t } = useTranslation('dashboard');
  const proven = item.status === 'helped before';

  return (
    <div className={`flex items-center gap-3 rounded-xl border p-4 transition-colors ${proven ? 'border-primary/25 bg-primary/[0.04]' : 'border-border bg-background hover:border-primary/25'}`}>
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${proven ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
        {proven ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <Circle className="h-4 w-4" aria-hidden="true" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{item.label}</p>
        <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{item.sentence}</p>
      </div>
      {item.href && (
        <Link
          to={item.href}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold ${proven ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'border border-border text-foreground hover:border-primary/40 hover:text-primary'}`}
        >
          <Play className="h-3 w-3" aria-hidden="true" fill="currentColor" />
          {proven ? t('growthPage.doItNow') : t('growthPage.tryIt')}
        </Link>
      )}
    </div>
  );
}

function StreakChip() {
  const { t } = useTranslation('dashboard');
  const { data: streak } = useCheckInStreak();
  if (!streak) return null;

  if (streak.current === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-border px-3 py-1.5 text-xs text-muted-foreground">
        <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{t('growthPage.streak.none')}
      </span>
    );
  }

  const isMilestone = STREAK_MILESTONES.includes(streak.current);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${isMilestone ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-cream' : 'border border-border bg-background text-foreground'}`}
      title={streak.nextMilestone != null ? t('growthPage.streak.nextMilestone', { count: streak.nextMilestone - streak.current, milestone: streak.nextMilestone }) : undefined}
    >
      <Flame className={`h-3.5 w-3.5 shrink-0 ${isMilestone ? 'fill-current' : 'text-orange-500'}`} aria-hidden="true" />
      {t('growthPage.streak.days', { count: streak.current })}
    </span>
  );
}

function FocusChip() {
  const { t } = useTranslation('dashboard');
  const { data: goal, isLoading } = useActiveGoal();
  if (isLoading) return null;

  if (!goal) {
    return (
      <Link to="/focus/new" className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-border px-3 py-1.5 text-xs text-muted-foreground hover:border-foreground/30">
        <Target className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{t('growthPage.focus.noneTitle')}
      </Link>
    );
  }

  const dayNumber = Math.max(1, daysBetween(goal.started_on, new Date().toISOString().slice(0, 10)) + 1);
  return (
    <span
      title={goal.statement}
      className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/[0.03] px-3 py-1.5 text-xs font-semibold text-primary"
    >
      <Target className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{t('focusGoal.active.dayOf', { day: dayNumber, total: goal.timeframe_days })}
    </span>
  );
}

/**
 * The page's one goal-tied block. With an active goal, it shows real
 * progress against it (day count, movement vs. baseline, next checkpoint).
 * With none, it's an actual invite card rather than empty space — the
 * header's FocusChip above is just a status pill, so this is where "set a
 * focus" gets its one real call to action on the page. Calls
 * useActiveGoal()/useGoalProgressSince() directly rather than folding into
 * useProgressStory, since a goal's baseline comparison is intentionally
 * fixed to since-the-goal-started and must not drift when the range tabs
 * above change.
 */
function GoalProgressSection() {
  const { t } = useTranslation('dashboard');
  const { data: goal, isLoading } = useActiveGoal();
  const { data: progressSince } = useGoalProgressSince(goal);
  if (isLoading) return null;

  if (!goal) {
    return (
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
        <CardHeader title={t('growthPage.focus.noneTitle')} subtitle={t('growthPage.focus.noneBody')} icon={Target} />
        <Link to="/focus/new" className="mt-3 inline-block text-xs font-semibold text-primary hover:underline">
          {t('growthPage.focus.noneTitle')}
        </Link>
      </section>
    );
  }

  const current = progressSince?.current ?? null;
  const movement = goalMovement(goal, current);
  const dayNumber = Math.max(1, daysBetween(goal.started_on, new Date().toISOString().slice(0, 10)) + 1);
  const today = new Date().toISOString().slice(0, 10);
  const checkpoint = nextCheckpoint(goal, today);
  const checkpointDays = checkpoint ? daysBetween(today, checkpoint.date) : null;

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-2">
      <CardHeader
        title={t('growthPage.sections.focusTitle')}
        subtitle={t('focusGoal.active.dayOf', { day: dayNumber, total: goal.timeframe_days })}
        icon={Target}
      />
      <p className="text-sm font-semibold text-foreground">{goal.statement}</p>
      {movement != null && (
        <p className="text-xs text-muted-foreground">
          {Math.abs(movement) < 0.5
            ? t('focusGoal.active.aboutTheSame')
            : movement > 0
              ? t('focusGoal.active.better', { amount: movement })
              : t('focusGoal.active.harder', { amount: Math.abs(movement) })}
          {' '}
          {t('growthPage.goalProgress.sinceArea', { area: goalAreaLabel(t, goal.area_key).toLowerCase() })}
        </p>
      )}
      {checkpointDays != null && (
        <p className="text-xs text-muted-foreground">
          {checkpointDays <= 0
            ? t('growthPage.goalProgress.checkpointToday')
            : t('growthPage.goalProgress.checkpointIn', { count: checkpointDays })}
        </p>
      )}
      <Link to="/focus/goal" className="inline-block text-xs font-medium text-primary">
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
function WellbeingHeroCard({ score, previousScore, rangeLabel, daily, sessionDates, summary, checkInCount }: { score: number | null; previousScore: number | null; rangeLabel: string; daily: DayPoint[]; sessionDates: string[]; summary: string; checkInCount: number }) {
  const { t } = useTranslation('dashboard');
  const band = score != null ? bandFor100(score) : null;
  const delta = score != null && previousScore != null ? score - previousScore : null;
  const ringLabel = score != null && band
    ? `${t('growthPage.scoreCard.title')}: ${score}/100 — ${bandLabel(t, band)}`
    : t('growthPage.scoreCard.title');

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div role="img" aria-label={ringLabel}>
          <ScoreRing score={score} band={band} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t('growthPage.scoreCard.title')}</p>
          {score == null ? (
            <p className="mt-2 text-sm text-muted-foreground">{t('growthPage.scoreCard.notEnoughData')}</p>
          ) : (
            <>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="rounded-full px-2.5 py-1 text-xs font-semibold" style={bandStyle(band!)}>{bandLabel(t, band!)}</span>
                {delta !== null && delta !== 0 && (
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${delta > 0 ? 'bg-emerald-600/15 text-emerald-700' : 'bg-destructive/10 text-destructive'}`}>
                    {delta > 0 ? '▲' : '▼'} {Math.abs(delta)} {t('growthPage.scoreCard.vsPrevious', { range: rangeLabel })}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-[11px] text-muted-foreground">{bandLegend100(t)}</p>
            </>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <StreakChip />
            <FocusChip />
          </div>
        </div>
      </div>

      <div className="mt-6 border-t border-border pt-5">
        <h2 className="mb-3 font-display text-lg text-foreground">{t("growthPage.moodTrend.title")}</h2>
        <MoodTrendChart daily={daily} sessionDates={sessionDates} />
      </div>

      {summary && <p className="mt-5 border-t border-border pt-5 text-sm leading-6">{summary}</p>}
      {checkInCount > 0 && (
        <p className="mt-3 text-xs text-muted-foreground">
          {checkInCount === 1 ? t('growthPage.savedEntry', { count: checkInCount }) : t('growthPage.savedEntries', { count: checkInCount })}
        </p>
      )}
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
    <DesktopShell><main className="w-full px-4 py-6 lg:px-0"><div className="mx-auto max-w-3xl lg:mx-0 space-y-8">
      <NextSessionPill className="w-full" />
      <p className="max-w-xl text-sm leading-6 text-muted-foreground">{t('growthPage.intro')}</p>
      <div className="grid grid-cols-4 gap-1 rounded-lg bg-muted p-1" role="tablist" aria-label={t('growthPage.timeRangeAriaLabel')}>{ranges.map((item) => <button key={item.value} type="button" role="tab" aria-selected={range === item.value} onClick={() => setRange(item.value)} className={`rounded-md px-2 py-2 text-xs font-medium ${range === item.value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>{item.label}</button>)}</div>
      {isLoading || !data ? <div className="space-y-3">{[0,1,2].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl bg-muted" />)}</div> : !data.hasAnyCheckIn ? <EmptyProgressState /> : <>
        <WellbeingHeroCard score={data.wellbeingScore} previousScore={data.previousWellbeingScore} rangeLabel={rangeLabel} daily={data.daily} sessionDates={data.sessionDates} summary={data.summary} checkInCount={data.checkInCount} />

        <GoalProgressSection />

        <ProgressInsights data={data} />

        {/* A tighter, lower-priority cluster for occasional/reference
            content — recap, sharing, privacy — set apart from the insight
            cards above by spacing alone, so the page reads "main content,
            then extras" rather than seven equally-weighted sections in a row. */}
        <div className="space-y-4 pt-2">
          {/* Collapsed by default — its full shareable-image card and download/
              share mechanics are unchanged underneath, just not competing with
              the rest of the page on first load. */}
          <details className="group border-t border-border pt-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-2xl text-foreground">
              {t('progress.monthInReview.seeSection')}
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="mt-4">
              <MonthInReview />
            </div>
          </details>
          <ShareWithTherapistCard therapistLinkId={therapistClientId} summary={data.summary} />
          <PrivacyNote />
        </div>
      </>}
    </div></main></DesktopShell><MobileBottomNav />
  </div>;
}

function ProgressInsights({ data }: { data: { patterns: PatternItem[]; goingWell: PatternItem[]; changes: ChangeItem[]; carryingTrends: CarryingTrendItem[]; helps: HelpItem[] } }) {
  const real = useRealLifeInsights();
  return (
    <div className="space-y-12 pt-4">
      <KeepsShowingUp real={real.data} patterns={data.patterns} goingWell={data.goingWell} changes={data.changes} carrying={data.carryingTrends} />
      <WhatHelps real={real.data?.helps} helps={data.helps} />
    </div>
  );
}

// Legacy cards kept for reference by older tests; not rendered.
void PatternsTabsCard; void HelpsCard;

function Learning({ text }: { text: string }) { return <p className="mt-4 rounded-xl border border-dashed border-border px-4 py-4 text-sm leading-6 text-muted-foreground">{text}</p>; }
