import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, ArrowRight, Play, ChevronDown } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { NextSessionPill } from '@/components/client';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useProgressStory, type StoryRange, type DayPoint, type ChangeItem, type PatternItem, type HelpItem } from '@/hooks/useProgressStory';
import { EmptyProgressState } from '@/components/growth/EmptyProgressState';
import { MonthInReview } from '@/components/growth/MonthInReview';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { format } from '@/lib/dateFormat';

const RANGES: { value: StoryRange; label: string }[] = [
  { value: '7d', label: '7 days' }, { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' }, { value: '1y', label: '1 year' },
];

const RHYTHM_STYLES: Record<DayPoint['state'], string> = { steady: 'bg-emerald-600', mixed: 'bg-amber-400', hard: 'bg-destructive', activity: 'bg-muted-foreground/45', empty: 'border border-border' };
const RHYTHM_LABELS: Record<DayPoint['state'], string> = { steady: 'good day', mixed: 'mixed day', hard: 'harder day', activity: 'saved activity', empty: 'nothing saved' };

function Rhythm({ daily }: { daily: DayPoint[] }) {
  const days = useMemo(() => daily.length > 42 ? daily.slice(-42) : daily, [daily]);
  const startLabel = days.length ? format(new Date(`${days[0].date}T00:00:00`), 'MMM d') : '';

  return (
    <div className="mt-6 rounded-lg border border-border bg-card p-4">
      {/* States its own direction and start date in words, before a single square has to be read. */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-foreground">{startLabel}</span>
        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          <ArrowRight className="h-3 w-3" aria-hidden="true" />{days.length} days
        </span>
        <span className="text-xs font-bold text-primary">Today</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1" role="img" aria-label={`Your saved wellbeing rhythm, from ${startLabel} to today`}>
        {days.map((day, index) => (
          <span
            key={day.date}
            title={`${day.date}: ${RHYTHM_LABELS[day.state]}`}
            aria-label={`${day.date}: ${RHYTHM_LABELS[day.state]}`}
            className={`h-3.5 w-3.5 rounded-[3px] ${RHYTHM_STYLES[day.state]} ${index === days.length - 1 ? 'ring-2 ring-offset-2 ring-offset-card ring-foreground' : ''}`}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-3 border-t border-border pt-3 text-[11px] text-muted-foreground">
        <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-emerald-600" />Good day</span>
        <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-amber-400" />Mixed day</span>
        <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-destructive" />Hard day</span>
        <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-muted-foreground/45" />Saved, no mood logged</span>
      </div>
    </div>
  );
}

function ChangeRow({ item }: { item: ChangeItem }) {
  return <div className="flex gap-3 border-t border-border py-3.5 first:border-0"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.direction === 'flat' ? 'bg-muted-foreground' : item.good ? 'bg-primary' : 'bg-destructive'}`} /><div><p className="text-sm leading-6">{item.sentence}</p><p className="text-xs text-muted-foreground">{item.direction === 'flat' ? 'Holding steady' : item.good ? 'Moving gently' : 'Worth noticing'}</p></div></div>;
}

const PATTERN_DOT: Record<PatternItem['signal'], string> = {
  notice: 'bg-amber-500',
  steady: 'bg-primary',
  early: 'border border-muted-foreground bg-transparent',
};

function PatternCard({ item }: { item: PatternItem }) {
  const [expanded, setExpanded] = useState(false);
  const canExpand = item.occurredOn.length > 0;

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <button
        type="button"
        onClick={() => canExpand && setExpanded((value) => !value)}
        aria-expanded={canExpand ? expanded : undefined}
        className={`flex w-full items-center gap-2.5 text-left ${canExpand ? 'cursor-pointer' : 'cursor-default'}`}
      >
        <span className={`h-2 w-2 shrink-0 rounded-full ${PATTERN_DOT[item.signal]}`} />
        <p className="flex-1 font-medium capitalize">{item.label}</p>
        <span className="shrink-0 text-xs text-muted-foreground">{item.count} times</span>
        {canExpand && <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />}
      </button>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.why}</p>
      {expanded && canExpand && (
        <div className="mt-3 border-t border-border pt-3">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">Mentioned on</p>
          <p className="mt-1.5 text-xs leading-5 text-foreground">{item.occurredOn.join(' · ')}</p>
        </div>
      )}
    </div>
  );
}

function HelpRow({ item }: { item: HelpItem }) {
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
          <Play className="h-3 w-3" aria-hidden="true" fill="currentColor" />Do it now
        </Link>
      )}
    </div>
  );
}

export default function Growth() {
  usePageMeta({ title: 'Your Wellbeing | Theralink', description: 'How you have been, what is changing, and what seems to help.' });
  const [range, setRange] = useState<StoryRange>('30d');
  const { data, isLoading } = useProgressStory(range);
  const rangeLabel = RANGES.find((item) => item.value === range)?.label.toLowerCase() ?? '';

  return <div className="min-h-screen bg-background pb-28 text-foreground md:pb-0">
    <PageHeader title="Progress" />
    <DesktopShell><main className="w-full px-4 py-6 lg:px-0"><div className="mx-auto max-w-3xl lg:mx-0 space-y-10">
      <NextSessionPill className="w-full" />
      <div><p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Your mental wellbeing</p><h1 className="mt-2 font-display text-3xl">A clearer view of how you have been</h1><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Built from what you save, what you try, and what you say helped. Never compared with anyone else.</p></div>
      <div className="grid grid-cols-4 gap-1 rounded-lg bg-muted p-1" role="tablist" aria-label="Time range">{RANGES.map((item) => <button key={item.value} type="button" role="tab" aria-selected={range === item.value} onClick={() => setRange(item.value)} className={`rounded-md px-2 py-2 text-xs font-medium ${range === item.value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>{item.label}</button>)}</div>
      {isLoading || !data ? <div className="space-y-3">{[0,1,2].map((item) => <div key={item} className="h-28 animate-pulse rounded-lg bg-muted" />)}</div> : !data.hasAnyCheckIn ? <EmptyProgressState /> : <>
        <section className="border-b border-border pb-9"><p className="text-xs font-medium text-muted-foreground">Last {rangeLabel}</p><p className="mt-3 max-w-2xl font-display text-2xl leading-9">{data.summary}</p><Rhythm daily={data.daily} /><p className="mt-4 text-xs text-muted-foreground">{data.checkInCount} saved {data.checkInCount === 1 ? 'entry' : 'entries'} in this period</p></section>

        <section><SectionHeading number="01" title="What's changing" subtitle="This period compared only with your own previous period." />{data.changes.length ? <div className="mt-4 border-y border-border">{data.changes.map((item) => <ChangeRow key={item.key} item={item} />)}</div> : <Learning text="A few more check-ins with mood, sleep, stress or energy will make changes visible here." />}</section>

        <section>
          <SectionHeading number="02" title="Patterns" subtitle="What keeps coming up when you check in — including what tends to come right before a harder day." />
          {data.patterns.length ? <>
            <div className="mt-5 space-y-3">{data.patterns.map((item) => <PatternCard key={item.label} item={item} />)}</div>
            <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-muted-foreground">
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-amber-500" />Worth noticing</span>
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-primary" />Recurring</span>
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full border border-muted-foreground" />Early — still watching</span>
            </div>
          </> : <Learning text="Recurring themes will appear after the same thing shows up more than once." />}
        </section>

        <section>
          <SectionHeading number="03" title="What helps" subtitle="Only what your own feedback backs up — never a generic suggestion." />
          {data.helps.length ? <div className="mt-5 divide-y divide-border border-y border-border">{data.helps.map((item) => <HelpRow key={item.label} item={item} />)}</div> : <Learning text="Complete an action and say how it felt. Theralink will only call something helpful when your feedback supports it." />}
        </section>


        <MonthInReview /><PrivacyNote />
      </>}
    </div></main></DesktopShell><MobileBottomNav />
  </div>;
}

function SectionHeading({ number, title, subtitle }: { number: string; title: string; subtitle: string }) { return <div className="grid grid-cols-[32px_1fr] gap-3"><p className="pt-1 text-xs text-muted-foreground">{number}</p><div><h2 className="font-display text-2xl">{title}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{subtitle}</p></div></div>; }
function Learning({ text }: { text: string }) { return <p className="mt-4 rounded-lg border border-dashed border-border px-4 py-4 text-sm leading-6 text-muted-foreground">{text}</p>; }
