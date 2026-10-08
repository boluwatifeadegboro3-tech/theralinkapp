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
import { useActiveGoal, useGoalProgressSince, daysBetween, goalAreaLabel, goalMovement, nextCheckpoint } from '@/hooks/useWellbeingGoal';
import { bandFor100, bandLabel, bandLegend100, bandStyle } from '@/lib/wellbeingBands';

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
        <div className="mt-3 space-y-3 border-t border-border pt-3">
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

function CardHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return <div><h2 className="font-display text-xl">{title}</h2>{subtitle && <p className="mt-1 text-sm leading-6 text-muted-foreground">{subtitle}</p>}</div>;
}

/**
 * Promoted out of the numbered section sequence and up the page — this is
 * the actionable part (do this now), so it shouldn't sit below three other
 * sections a user has to scroll past first. Split into two groups instead
 * of one flat list: a proven thing and a thing with one early success look
 * identical in a flat list — grouping by actual confidence (same "helped
 * before" vs. everything-else split the icon already encodes) makes that
 * distinction legible at a glance instead of requiring reading every
 * sentence.
 */
function HelpsCard({ helps }: { helps: HelpItem[] }) {
  const { t } = useTranslation('dashboard');
  const proven = helps.filter((item) => item.status === 'helped before');
  const exploring = helps.filter((item) => item.status !== 'helped before');
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <CardHeader title={t('growthPage.sections.helpsTitle')} subtitle={t('growthPage.sections.helpsSubtitle')} />
      {helps.length ? (
        <div className="mt-4 space-y-5">
          {proven.length > 0 && (
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-primary">{t('growthPage.helpsGroups.proven')}</p>
              <div className="mt-2 divide-y divide-border border-y border-border">{proven.map((item) => <HelpRow key={item.label} item={item} />)}</div>
            </div>
          )}
          {exploring.length > 0 && (
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">{t('growthPage.helpsGroups.exploring')}</p>
              <div className="mt-2 divide-y divide-border border-y border-border">{exploring.map((item) => <HelpRow key={item.label} item={item} />)}</div>
            </div>
          )}
        </div>
      ) : <Learning text={t('growthPage.learning.helps')} />}
    </div>
  );
}

/**
 * Patterns and What's going well merged into one card with a tappable
 * toggle — previously two separate, visually-identical sections that read
 * as a confusing near-duplicate pair. Reuses the existing PatternList/
 * PatternCard components unchanged; only the surrounding chrome (one card,
 * one heading, a tab switch instead of two stacked "01"/"03" sections) is new.
 */
function PatternsTabsCard({ patterns, goingWell }: { patterns: PatternItem[]; goingWell: PatternItem[] }) {
  const { t } = useTranslation('dashboard');
  const [tab, setTab] = useState<'patterns' | 'goingWell'>('patterns');
  const isPatterns = tab === 'patterns';

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h2 className="font-display text-xl">{t('growthPage.sections.combinedPatternsTitle')}</h2>
      <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1" role="tablist">
        <button type="button" role="tab" aria-selected={isPatterns} onClick={() => setTab('patterns')} className={`rounded-md px-3 py-2 text-xs font-semibold ${isPatterns ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>{t('growthPage.tabs.patterns')}</button>
        <button type="button" role="tab" aria-selected={!isPatterns} onClick={() => setTab('goingWell')} className={`rounded-md px-3 py-2 text-xs font-semibold ${!isPatterns ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>{t('growthPage.tabs.goingWell')}</button>
      </div>

      {isPatterns ? (
        <>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">{t('growthPage.sections.patternsSubtitle')}</p>
          {patterns.length ? <>
            <PatternList items={patterns} tone="pattern" />
            <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-muted-foreground">
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-amber-500" />{t('growthPage.legend.worthNoticing')}</span>
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-primary" />{t('growthPage.legend.recurring')}</span>
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full border border-muted-foreground" />{t('growthPage.legend.earlyWatching')}</span>
            </div>
          </> : <Learning text={t('growthPage.learning.patterns')} />}
        </>
      ) : (
        <>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">{t('growthPage.sections.goingWellSubtitle')}</p>
          {goingWell.length ? <>
            <PatternList items={goingWell} tone="positive" />
            <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-muted-foreground">
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-emerald-600" />{t('growthPage.legend.goingWellShowingUp')}</span>
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full border border-emerald-600/60" />{t('growthPage.legend.earlyWatching')}</span>
            </div>
          </> : <Learning text={t('growthPage.learning.goingWell')} />}
        </>
      )}
    </div>
  );
}

/**
 * "What's changing" (the four numeric measures + topic shifts) and the
 * carrying-tag trend rows merged into one comparison card — both are
 * fundamentally the same question ("what's different from last period")
 * just applied to different source data, so they read better as one card
 * with a subheading than two separate stacked sections.
 */
function ComparedToLastPeriodCard({ changes, carryingTrends }: { changes: ChangeItem[]; carryingTrends: CarryingTrendItem[] }) {
  const { t } = useTranslation('dashboard');
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <CardHeader title={t('growthPage.sections.comparedTitle')} subtitle={t('growthPage.sections.changesSubtitle')} />
      {changes.length ? <div className="mt-4 border-y border-border">{changes.map((item) => <ChangeRow key={item.key} item={item} />)}</div> : <Learning text={t('growthPage.learning.changes')} />}
      <div className="mt-5 border-t border-border pt-4">
        <p className="text-xs font-medium text-muted-foreground">{t('growthPage.carrying.title')}</p>
        {carryingTrends.length > 0
          ? <div className="mt-3 space-y-3">{carryingTrends.map((item) => <CarryingTrendRow key={item.id} item={item} />)}</div>
          : <Learning text={t('growthPage.learning.carrying')} />}
      </div>
    </div>
  );
}

function HelpRow({ item }: { item: HelpItem }) {
  const { t } = useTranslation('dashboard');
  const proven = item.status === 'helped before';
  return (
    <div className="py-4">
      <div className="flex gap-3">
        {proven ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />}
        <div>
          <p className="text-sm font-medium">{item.label}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.sentence}</p>
        </div>
      </div>
      {item.href && (
        <Link to={item.href} className="ml-7 mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
          <Play className="h-3 w-3" aria-hidden="true" fill="currentColor" />{proven ? t('growthPage.doItNow') : t('growthPage.tryIt')}
        </Link>
      )}
    </div>
  );
}

/**
 * A compact current-streak chip (consecutive days with a check-in, ending
 * today or yesterday) — sits inline next to the focus chip instead of its
 * own full-width card, so "how's my streak" and "what am I working on" read
 * as two small facts beside the score, not two more stacked cards repeating
 * the page's rhythm.
 */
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

/**
 * A compact pointer to the active goal (useWellbeingGoal) — the fuller
 * version with the review flow already lives at /focus/goal, so this chip
 * just names it and gets out of the way instead of duplicating its detail
 * (statement, movement-vs-baseline) in a second full-width card here.
 */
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
    <Link
      to="/focus/goal"
      title={goal.statement}
      className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/[0.03] px-3 py-1.5 text-xs font-semibold text-primary hover:border-primary/40"
    >
      <Target className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{t('focusGoal.active.dayOf', { day: dayNumber, total: goal.timeframe_days })}
    </Link>
  );
}

/**
 * The rebuilt lower section's one goal-tied block — deliberately not a
 * numbered section like Patterns/What's going well/What helps below it,
 * since it's personally-set, not pattern-mined. Renders nothing when there's
 * no active goal: the header's own FocusChip above already owns the "set a
 * focus" call to action, so a second one here would just duplicate it.
 * Calls useActiveGoal()/useGoalProgressSince() directly (same hooks
 * WellbeingGoal.tsx already uses) rather than folding into useProgressStory,
 * whose data is driven by this page's own selectable day-range tabs — a
 * goal's baseline comparison is intentionally always since the goal
 * started, so it must not drift when the user taps a different range tab.
 */
function GoalProgressSection() {
  const { t } = useTranslation('dashboard');
  const { data: goal, isLoading } = useActiveGoal();
  const { data: progressSince } = useGoalProgressSince(goal);
  if (isLoading || !goal) return null;

  const current = progressSince?.current ?? null;
  const movement = goalMovement(goal, current);
  const dayNumber = Math.max(1, daysBetween(goal.started_on, new Date().toISOString().slice(0, 10)) + 1);
  const today = new Date().toISOString().slice(0, 10);
  const checkpoint = nextCheckpoint(goal, today);
  const checkpointDays = checkpoint ? daysBetween(today, checkpoint.date) : null;

  return (
    <section
      className="rounded-2xl p-5 space-y-2"
      style={{ background: 'var(--positive-bg)', border: '1px solid var(--positive-border)' }}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
        {t('focusGoal.active.dayOf', { day: dayNumber, total: goal.timeframe_days })}
      </p>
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
 * The page's single headline card: score + trend chart + streak/focus chips
 * + one plain sentence of what's happening + (at most) one next step. This
 * replaces four previously separate, stacked cards (score, streak, focus,
 * "at a glance") that each restated a version of "how are you doing" —
 * four different framings of the same handful of facts read as noise, not
 * depth.
 */
function StatusCard({ score, previousScore, rangeLabel, daily, summary, helps }: { score: number | null; previousScore: number | null; rangeLabel: string; daily: DayPoint[]; summary: string; helps: HelpItem[] }) {
  const { t } = useTranslation('dashboard');
  const delta = score != null && previousScore != null ? score - previousScore : null;
  const helped = helps.find((h) => h.status === 'helped before');
  const retry = helps.find((h) => h.status === 'worth trying again' && h.href);
  // Only offer a next step when there's genuinely a best one on record —
  // a generic "do a check-in" fallback here just repeats the page's own
  // entry points (NextSessionPill, the bottom-nav check-in tab).
  const next = helped?.href
    ? { label: t('growthPage.atAGlance.doItAgain', { label: helped.label }), href: helped.href }
    : retry
      ? { label: t('growthPage.atAGlance.tryItAgain', { label: retry.label }), href: retry.href! }
      : null;

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t('growthPage.scoreCard.title')}</p>
      {score == null ? (
        <p className="mt-3 text-sm text-muted-foreground">{t('growthPage.scoreCard.notEnoughData')}</p>
      ) : (
        <>
          <div className="mt-2 flex items-baseline gap-3">
            <span className="font-display text-4xl">{score}</span>
            <span className="rounded-full px-2.5 py-1 text-xs font-semibold" style={bandStyle(bandFor100(score))}>
              {bandLabel(t, bandFor100(score))}
            </span>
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

      <div className="mt-5">
        <p className="mb-2 text-xs font-medium text-muted-foreground">{t('growthPage.moodTrend.title')}</p>
        <MoodTrendChart daily={daily} />
      </div>

      {summary && <p className="mt-4 border-t border-border pt-4 text-sm leading-6">{summary}</p>}
      {next && (
        <Link to={next.href} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />{next.label}
        </Link>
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
    <DesktopShell><main className="w-full px-4 py-6 lg:px-0"><div className="mx-auto max-w-3xl lg:mx-0 space-y-10">
      <NextSessionPill className="w-full" />
      <div><p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{t('growthPage.eyebrow')}</p><h1 className="mt-2 font-display text-3xl">{t('growthPage.title')}</h1><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{t('growthPage.intro')}</p></div>
      <div className="grid grid-cols-4 gap-1 rounded-lg bg-muted p-1" role="tablist" aria-label={t('growthPage.timeRangeAriaLabel')}>{ranges.map((item) => <button key={item.value} type="button" role="tab" aria-selected={range === item.value} onClick={() => setRange(item.value)} className={`rounded-md px-2 py-2 text-xs font-medium ${range === item.value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>{item.label}</button>)}</div>
      {isLoading || !data ? <div className="space-y-3">{[0,1,2].map((item) => <div key={item} className="h-28 animate-pulse rounded-lg bg-muted" />)}</div> : !data.hasAnyCheckIn ? <EmptyProgressState /> : <>
        <StatusCard score={data.wellbeingScore} previousScore={data.previousWellbeingScore} rangeLabel={rangeLabel} daily={data.daily} summary={data.summary} helps={data.helps} />

        <section className="border-b border-border pb-9"><p className="text-xs font-medium text-muted-foreground">{t('growthPage.lastPeriod', { range: rangeLabel })}</p><Rhythm daily={data.daily} totalDays={STORY_RANGE_DAYS[range]} /><p className="mt-4 text-xs text-muted-foreground">{data.checkInCount === 1 ? t('growthPage.savedEntry', { count: data.checkInCount }) : t('growthPage.savedEntries', { count: data.checkInCount })}</p></section>

        <GoalProgressSection />

        <HelpsCard helps={data.helps} />

        <PatternsTabsCard patterns={data.patterns} goingWell={data.goingWell} />

        <ComparedToLastPeriodCard changes={data.changes} carryingTrends={data.carryingTrends} />

        <MonthInReview />
        <ShareWithTherapistCard therapistLinkId={therapistClientId} summary={data.summary} />
        <PrivacyNote />
      </>}
    </div></main></DesktopShell><MobileBottomNav />
  </div>;
}

function Learning({ text }: { text: string }) { return <p className="mt-4 rounded-lg border border-dashed border-border px-4 py-4 text-sm leading-6 text-muted-foreground">{text}</p>; }
