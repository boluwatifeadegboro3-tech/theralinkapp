import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { ChevronDown, Flame, Target, Leaf } from 'lucide-react';
import { useRealLifeInsights } from '@/hooks/useRealLifeInsights';
import { CardHeader } from '@/components/growth/CardHeader';
import { BrandLoader } from '@/components/BrandLoader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { NextSessionPill } from '@/components/client';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useProgressStory, useCheckInStreak, STREAK_MILESTONES, type StoryRange, type DayPoint, type ChangeItem } from '@/hooks/useProgressStory';
import { EmptyProgressState } from '@/components/growth/EmptyProgressState';
import { MoodTrendChart } from '@/components/growth/MoodTrendChart';
import { MonthInReview } from '@/components/growth/MonthInReview';
import { summaryReady, lifeReady, fromOwnWords } from '@/lib/lifeEvidence';
import { InsightTabs } from '@/components/growth/InsightSections';
import { ShareWithTherapistCard } from '@/components/growth/ShareWithTherapistCard';
import { AssessmentProgressCard, HowYouCopeCard, PrintSummaryButton } from '@/components/growth/ProgressExtras';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { useActiveGoal, useGoalProgressSince, daysBetween, goalMovement, nextCheckpoint } from '@/hooks/useWellbeingGoal';
import { bandFor100, bandLabel, bandLegend100, bandStyle, type WellbeingBand } from '@/lib/wellbeingBands';
import { Button } from '@/components/ui/button';
import { TabsContent } from '@/components/ui/tabs';
import { ProgressTabs, PROGRESS_TABS, type ProgressTab } from '@/components/growth/ProgressTabs';
import { WellbeingStory } from '@/components/growth/WellbeingStory';
import { MirrorCard } from '@/components/growth/MirrorCard';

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

  // No pill when there's no active goal — the goal card below already
  // covers this state on its own, once; a second "set a focus" button up
  // here just repeats it.
  if (!goal) return null;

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
const fmtDay = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

/** Plain-sentence detail for the chosen period, built only from days that
 * actually have a mood value. Each line is hidden when the data can't back it. */
function PeriodDetail({ daily, rangeLabel }: { daily: DayPoint[]; rangeLabel: string }) {
  const rated = daily.filter((d) => d.value != null) as (DayPoint & { value: number })[];
  if (rated.length < 2) {
    return <p className="mt-4 text-sm text-muted-foreground">A fuller summary appears after a few more days with a mood rating. Nothing is guessed.</p>;
  }
  const avg = rated.reduce((a, d) => a + d.value, 0) / rated.length;
  const best = rated.reduce((a, d) => (d.value > a.value ? d : a));
  const hardest = rated.reduce((a, d) => (d.value < a.value ? d : a));
  const lines: string[] = [
    `Across ${rangeLabel.toLowerCase()}, you rated your mood on ${rated.length} ${rated.length === 1 ? 'day' : 'days'}, averaging ${avg.toFixed(1)} out of 10.`,
  ];
  if (best.value !== hardest.value) {
    lines.push(`Your brightest day was ${fmtDay(best.date)} (${best.value}/10) and your hardest was ${fmtDay(hardest.date)} (${hardest.value}/10).`);
  } else {
    lines.push(`Your mood held at ${best.value}/10 on every day you rated it.`);
  }
  if (rated.length >= 6) {
    const half = Math.floor(rated.length / 2);
    const a = rated.slice(0, half).reduce((x, d) => x + d.value, 0) / half;
    const b = rated.slice(half).reduce((x, d) => x + d.value, 0) / (rated.length - half);
    const diff = b - a;
    lines.push(Math.abs(diff) < 0.5
      ? 'Your mood was about the same in the second half of this period as the first.'
      : `In the second half of this period your mood was ${Math.abs(diff).toFixed(1)} points ${diff > 0 ? 'higher' : 'lower'} on average than in the first half.`);
  }
  return (
    <div className="mt-5 rounded-xl border-l-2 border-primary/60 bg-primary/[0.03] px-4 py-3.5">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">This period in detail</p>
      <ul className="mt-2 space-y-1.5 text-sm leading-6 text-foreground">
        {lines.map((l) => <li key={l}>{l}</li>)}
      </ul>
    </div>
  );
}

function WellbeingHeroCard({ score, previousScore, rangeLabel, daily, sessionDates, summary, checkInCount, previousCheckInCount, measures = [] }: { score: number | null; previousScore: number | null; rangeLabel: string; daily: DayPoint[]; sessionDates: string[]; summary: string; checkInCount: number; previousCheckInCount: number; measures?: ChangeItem[] }) {
  const { t } = useTranslation('dashboard');
  const band = score != null ? bandFor100(score) : null;
  // Same 3-check-in floor as everywhere else on this page that compares a
  // before/after — fewer than that on either side and a "▲48" badge reads
  // far more confident than the data actually backs up.
  const hasEnoughForDelta = checkInCount >= 3 && previousCheckInCount >= 3;
  const delta = score != null && previousScore != null && hasEnoughForDelta ? score - previousScore : null;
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
              <div className="mt-3 max-w-xs" aria-label={bandLegend100(t)}>
                <div className="relative grid grid-cols-[39fr_30fr_31fr] gap-1">
                  <span className={`h-1.5 rounded-full ${band === 'struggling' ? 'bg-destructive' : 'bg-muted'}`} />
                  <span className={`h-1.5 rounded-full ${band === 'gettingBy' ? 'bg-sage' : 'bg-muted'}`} />
                  <span className={`h-1.5 rounded-full ${band === 'doingWell' ? 'bg-primary' : 'bg-muted'}`} />
                </div>
                <div className="mt-1.5 grid grid-cols-[39fr_30fr_31fr] gap-1 text-[10px] leading-tight text-muted-foreground">
                  <span>{bandLabel(t, 'struggling')}<br /><span className="tabular-nums">0 to 39</span></span>
                  <span>{bandLabel(t, 'gettingBy')}<br /><span className="tabular-nums">40 to 69</span></span>
                  <span>{bandLabel(t, 'doingWell')}<br /><span className="tabular-nums">70 to 100</span></span>
                </div>
              </div>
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
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(() => {
          const counted = daily.filter((d) => d.entries > 0);
          const steady = counted.filter((d) => d.state === 'steady').length;
          const hard = counted.filter((d) => d.state === 'hard').length;
          return [
            ['Days with an entry', `${counted.length} of ${daily.length}`],
            ['Steadier days', String(steady)],
            ['Harder days', String(hard)],
            ['Sessions', String(sessionDates.length)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-muted/40 px-3 py-3">
              <div className="text-[11px] text-muted-foreground">{label}</div>
              <div className="mt-0.5 font-display text-xl tabular-nums text-foreground">{value}</div>
            </div>
          ));
        })()}
      </div>
      <PeriodDetail daily={daily} rangeLabel={rangeLabel} />
      {measures.length > 0 && (
        <ul className="mt-4 space-y-1.5 text-sm">
          {measures.map((m) => (
            <li key={m.key} className="flex items-start gap-2">
              <span aria-hidden className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${m.direction === 'flat' ? 'bg-muted-foreground/50' : m.good ? 'bg-primary' : 'bg-destructive'}`} />
              <span className="text-muted-foreground">{m.sentence}</span>
            </li>
          ))}
        </ul>
      )}
      {checkInCount > 0 && (
        <p className="mt-3 text-xs text-muted-foreground">
          {checkInCount === 1 ? t('growthPage.savedEntry', { count: checkInCount }) : t('growthPage.savedEntries', { count: checkInCount })}
        </p>
      )}
    </div>
  );
}

function NotEnoughYet({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-6 text-center">
      <Leaf className="mx-auto h-6 w-6 text-forest" aria-hidden="true" />
      <p className="mt-3 font-display text-lg text-foreground">Keep checking in</p>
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
  const { t } = useTranslation('dashboard');
  usePageMeta({ title: 'Your Wellbeing | Theralink', description: 'How you have been, what is changing, and what seems to help.' });
  const [range, setRange] = useState<StoryRange>('30d');
  const { data, isLoading } = useProgressStory(range);
  const { therapistClientId } = useLinkedTherapist();
  const ranges = getRanges(t);
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab');
  const tab: ProgressTab = PROGRESS_TABS.some(([k]) => k === rawTab) ? (rawTab as ProgressTab) : 'summary';
  const selectTab = (key: ProgressTab) => { const next = new URLSearchParams(params); next.set('tab', key); setParams(next, { replace: true }); };
  const rangeLabel = ranges.find((item) => item.value === range)?.label.toLowerCase() ?? '';

  return <div className="min-h-screen bg-background pb-28 text-foreground md:pb-0">
    <DesktopShell><main className="w-full px-4 py-8 sm:px-6 lg:px-8"><div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-5">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">{t('growthPage.redesign.eyebrow', 'YOUR JOURNEY')}</p>
        <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">{t('growthPage.redesign.title', 'Progress')}</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{t('growthPage.redesign.subtitle', 'Small steps make a meaningful difference.')}</p>
      </header>
      <div className="grid w-full max-w-md shrink-0 grid-cols-4 gap-1 rounded-full border border-border/70 bg-card p-1" role="group" aria-label={t('growthPage.timeRangeAriaLabel')}>{ranges.map((item) => <Button key={item.value} type="button" variant="ghost" aria-pressed={range === item.value} onClick={() => setRange(item.value)} className={`min-h-10 rounded-full px-2 py-1.5 text-xs font-medium ${range === item.value ? 'bg-forest text-forest-foreground shadow-sm hover:bg-forest hover:text-forest-foreground' : 'text-muted-foreground'}`}>{item.label}</Button>)}</div>
      </div>
      {isLoading || !data ? <BrandLoader /> : !data.hasAnyCheckIn ? <EmptyProgressState /> : <>
        <div className="grid gap-5">
          <section className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6" aria-labelledby="steadiness-heading">
            <h2 id="steadiness-heading" className="font-display text-xl">{t('growthPage.redesign.steadiness', 'Overall steadiness')}</h2>
            <p className="mb-6 mt-1 text-sm text-muted-foreground">{t('growthPage.redesign.chartSubtitle', 'Your recorded mood over time.')}</p>
            <MoodTrendChart daily={data.daily} sessionDates={data.sessionDates} />
          </section>
          <section className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6" aria-labelledby="notes-heading">
            <div className="flex items-center justify-between gap-4">
              <h2 id="notes-heading" className="font-display text-xl">{t('growthPage.redesign.notes', 'Your notes')}</h2>
              <Link to="/history" className="rounded text-sm text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest">{t('growthPage.redesign.viewAll', 'View all')}</Link>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{t('growthPage.redesign.notesSubtitle', 'Moments of insight, strength and growth.')}</p>
            {data.journey.some((entry) => entry.kind !== 'action' && entry.detail.trim()) ? (
              <ul className="mt-6 space-y-5">
                {data.journey.filter((entry) => entry.kind !== 'action' && entry.detail.trim()).slice(0, 3).map((entry) => (
                  <li key={entry.id} className="flex items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-pale text-forest"><Leaf className="h-5 w-5" aria-hidden="true" /></span>
                    <div className="min-w-0">
                      {entry.href ? <Link to={entry.href} className="block rounded text-sm leading-6 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"><span className="line-clamp-3 break-words font-display text-[15px] italic">“{entry.detail}”</span></Link> : <p className="line-clamp-3 break-words font-display text-[15px] italic leading-6">“{entry.detail}”</p>}
                      <time dateTime={entry.date} className="mt-1 block text-xs text-muted-foreground">{new Date(entry.date).toLocaleDateString()}</time>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-8 text-sm leading-6 text-muted-foreground">{t('growthPage.redesign.noNotes', 'Your written reflections will appear here when you have notes to look back on.')}</p>}
          </section>
        </div>
        <aside className="flex flex-wrap items-center gap-4 rounded-2xl border border-border/50 bg-sage-pale px-5 py-5 text-forest sm:px-6">
          <Leaf className="h-6 w-6 shrink-0" aria-hidden="true" />
          <p className="min-w-0 flex-1 text-sm leading-6">{t('growthPage.redesign.encouragement', "Progress isn't a straight line, but you're still moving forward.")}</p>
          <span className="text-xs">{t('growthPage.redesign.reassurance', "You've got this.")}</span>
        </aside>
        <NextSessionPill className="w-full" />
        <ProgressTabs value={tab} onValueChange={selectTab}>

        <TabsContent value="summary" forceMount hidden={tab !== 'summary'} className="scroll-mt-20 space-y-4 motion-reduce:animate-none">
          {!summaryReady(data.daily) ? <NotEnoughYet text="Your summary appears once you've checked in on at least five different days, so it reflects real patterns rather than a guess." /> : <>
          <WellbeingStory data={data} />
          <WellbeingHeroCard score={data.wellbeingScore} previousScore={data.previousWellbeingScore} rangeLabel={rangeLabel} daily={data.daily} sessionDates={data.sessionDates} summary={data.summary} checkInCount={data.checkInCount} previousCheckInCount={data.previousCheckInCount} measures={data.changes.filter((c) => !c.specific)} />
          </>}
        </TabsContent>

        <TabsContent value="life" forceMount hidden={tab !== 'life'} className="scroll-mt-20 space-y-3 motion-reduce:animate-none">
          <SectionLabel title="Your life" hint="Drawn from what you've written and said." />
          <ProgressInsights data={data} />
        </TabsContent>

        <TabsContent value="checks" forceMount hidden={tab !== 'checks'} className="scroll-mt-20 space-y-4 motion-reduce:animate-none">
          <SectionLabel title="Check-ups & focus" hint="Your questionnaire results and what you're working on." />
          <AssessmentProgressCard />
          <GoalProgressSection />
        </TabsContent>

        <TabsContent value="steady" forceMount hidden={tab !== 'steady'} className="scroll-mt-20 space-y-3 motion-reduce:animate-none">
          <SectionLabel title="Steadiness" hint="How sleep and hard days affect how you feel." />
          <MirrorCard />
          <HowYouCopeCard daily={data.daily} />
        </TabsContent>

        <TabsContent value="more" forceMount hidden={tab !== 'more'} className="scroll-mt-20 space-y-4 motion-reduce:animate-none">
          <SectionLabel title="Review & share" hint="Look back over your month, or pass a summary to someone who supports you." />
          <details className="group rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-lg text-foreground">
              {t('progress.monthInReview.seeSection')}
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="mt-4">
              <MonthInReview />
            </div>
          </details>
          <ShareWithTherapistCard therapistLinkId={therapistClientId} summary={data.summary} />
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">A one-page summary for your GP or another professional.</p>
            <PrintSummaryButton summary={data.summary} score={data.wellbeingScore} />
          </div>
          <PrivacyNote />
        </TabsContent>
        </ProgressTabs>
      </>}
    </div></main></DesktopShell><MobileBottomNav />
  </div>;
}

function ProgressInsights(_props: { data: unknown }) {
  const real = useRealLifeInsights();
  const paused = real.error instanceof Error && real.error.message === 'insights_paused';
  return (<>
    {paused && (
      <p role="status" className="mb-4 rounded-xl border-l-2 border-primary/60 bg-primary/[0.03] px-4 py-3 text-sm text-muted-foreground">
        Written insights are taking a short pause and will come back on their own. Everything you have logged is safe and still shown below.
      </p>
    )}
    {real.isLoading ? <BrandLoader /> : !lifeReady([real.data?.patterns, real.data?.goingWell, real.data?.changing, real.data?.helps]) ? (
      <NotEnoughYet text="This fills in once you've written about your life on a few different days, in check-ins, Moments or your journal. It only shows things you've actually mentioned more than once." />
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
