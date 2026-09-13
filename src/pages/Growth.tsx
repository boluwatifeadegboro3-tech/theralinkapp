import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, Compass, ListChecks } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { NextSessionPill } from '@/components/client';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useProgressStory, type StoryRange, type DayPoint, type ChangeItem } from '@/hooks/useProgressStory';
import { EmptyProgressState } from '@/components/growth/EmptyProgressState';
import { MonthInReview } from '@/components/growth/MonthInReview';
import { WeeklyFeedbackStrip } from '@/components/growth/WeeklyFeedbackStrip';
import { PrivacyNote } from '@/components/common/PrivacyNote';

const RANGES: { value: StoryRange; label: string }[] = [
  { value: '7d', label: '7 days' }, { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' }, { value: '1y', label: '1 year' },
];

function Rhythm({ daily }: { daily: DayPoint[] }) {
  const days = useMemo(() => daily.length > 42 ? daily.slice(-42) : daily, [daily]);
  const styles: Record<DayPoint['state'], string> = { steady: 'bg-emerald-600', mixed: 'bg-amber-400', hard: 'bg-destructive', activity: 'bg-muted-foreground/45', empty: 'border border-border' };
  const labels: Record<DayPoint['state'], string> = { steady: 'steady day', mixed: 'mixed day', hard: 'harder day', activity: 'saved activity', empty: 'nothing saved' };
  return <div className="mt-6"><div className="flex flex-wrap gap-1.5" role="img" aria-label="Your saved wellbeing rhythm">{days.map((day) => <span key={day.date} title={`${day.date}: ${labels[day.state]}`} aria-label={`${day.date}: ${labels[day.state]}`} className={`h-3.5 w-3.5 rounded-[3px] ${styles[day.state]}`} />)}</div><div className="mt-3 flex flex-wrap gap-3 text-[11px] text-muted-foreground"><span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-emerald-600" />Steady</span><span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-amber-400" />Mixed</span><span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-destructive" />Harder</span><span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-muted-foreground/45" />Saved activity</span></div></div>;
}

function ChangeRow({ item }: { item: ChangeItem }) {
  return <div className="flex gap-3 border-t border-border py-3.5 first:border-0"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.direction === 'flat' ? 'bg-muted-foreground' : item.good ? 'bg-primary' : 'bg-destructive'}`} /><div><p className="text-sm leading-6">{item.sentence}</p><p className="text-xs text-muted-foreground">{item.direction === 'flat' ? 'Holding steady' : item.good ? 'Moving gently' : 'Worth noticing'}</p></div></div>;
}

export default function Growth() {
  usePageMeta({ title: 'Your Wellbeing | Theralink', description: 'How you have been, what is changing, and what seems to help.' });
  const [range, setRange] = useState<StoryRange>('30d');
  const { data, isLoading } = useProgressStory(range);
  const rangeLabel = RANGES.find((item) => item.value === range)?.label.toLowerCase() ?? '';

  return <div className="min-h-screen bg-background pb-28 text-foreground md:pb-0">
    <PageHeader title="Progress" />
    <main className="mx-auto w-full max-w-screen-2xl px-4 py-6 lg:px-8"><div className="mx-auto max-w-3xl space-y-10">
      <NextSessionPill className="w-full" />
      <div><p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Your mental wellbeing</p><h1 className="mt-2 font-display text-3xl">A clearer view of how you have been</h1><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Built from what you save, what you try, and what you say helped. Never compared with anyone else.</p></div>
      <div className="grid grid-cols-4 gap-1 rounded-lg bg-muted p-1" role="tablist" aria-label="Time range">{RANGES.map((item) => <button key={item.value} type="button" role="tab" aria-selected={range === item.value} onClick={() => setRange(item.value)} className={`rounded-md px-2 py-2 text-xs font-medium ${range === item.value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>{item.label}</button>)}</div>
      {isLoading || !data ? <div className="space-y-3">{[0,1,2].map((item) => <div key={item} className="h-28 animate-pulse rounded-lg bg-muted" />)}</div> : !data.hasAnyCheckIn ? <EmptyProgressState /> : <>
        <section className="border-b border-border pb-9"><p className="text-xs font-medium text-muted-foreground">Last {rangeLabel}</p><p className="mt-3 max-w-2xl font-display text-2xl leading-9">{data.summary}</p><Rhythm daily={data.daily} /><p className="mt-4 text-xs text-muted-foreground">{data.checkInCount} saved {data.checkInCount === 1 ? 'entry' : 'entries'} in this period</p></section>

        <section><SectionHeading number="01" title="What's changing" subtitle="This period compared only with your own previous period." />{data.changes.length ? <div className="mt-4 border-y border-border">{data.changes.map((item) => <ChangeRow key={item.key} item={item} />)}</div> : <Learning text="A few more check-ins with mood, sleep, stress or energy will make changes visible here." />}</section>

        <section><SectionHeading number="02" title="Patterns" subtitle="Feelings, situations and body signals that return in what you save." />{data.patterns.length ? <div className="mt-5 grid gap-3 sm:grid-cols-2">{data.patterns.map((item) => <div key={item.label} className="rounded-lg border border-border bg-card p-4"><div className="flex items-center justify-between gap-3"><p className="font-medium capitalize">{item.label}</p><span className="text-xs text-muted-foreground">{item.count} times</span></div><p className="mt-2 text-xs text-muted-foreground">{item.confidence === 'pattern' ? 'A recurring pattern in this period' : 'An early observation, not a conclusion'}</p></div>)}</div> : <Learning text="Recurring themes will appear after the same thing shows up more than once." />}</section>

        <section><SectionHeading number="03" title="What helps" subtitle="Based on actions you completed and the feedback you gave afterwards." />{data.helps.length ? <div className="mt-5 divide-y divide-border border-y border-border">{data.helps.map((item) => <div key={item.label} className="flex gap-3 py-4">{item.status === 'helped before' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />}<div><p className="text-sm font-medium">{item.label}</p><p className="mt-1 text-sm leading-6 text-muted-foreground">{item.sentence}</p></div></div>)}</div> : <Learning text="Complete an action and say how it felt. Theralink will only call something helpful when your feedback supports it." />}</section>

        <section><SectionHeading number="04" title="Your current focus" subtitle="Only the areas you currently have saved shape your next check-in." />{data.focusAreas.length ? <div className="mt-4 flex flex-wrap gap-2">{data.focusAreas.map((item) => <span key={item} className="rounded-md border border-border bg-card px-3 py-2 text-sm capitalize">{item}</span>)}</div> : <Learning text="Choose what you are working through so future check-ins can begin in the right place." />}<Link to="/profile/focus-areas" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary">Update focus areas <ArrowRight className="h-4 w-4" /></Link></section>

        <section><SectionHeading number="05" title="Your journey" subtitle="Check-ins, journal entries, rituals, reflections and completed actions in one timeline." /><div className="mt-5 divide-y divide-border border-y border-border">{data.journey.slice(0, 12).map((item) => { const content = <div className="flex items-start gap-3 py-4"><span className="mt-0.5 text-muted-foreground">{item.kind === 'action' ? <ListChecks className="h-4 w-4" /> : <Compass className="h-4 w-4" />}</span><div className="min-w-0 flex-1"><div className="flex items-baseline justify-between gap-3"><p className="truncate text-sm font-medium">{item.label}</p><time className="shrink-0 text-[11px] text-muted-foreground">{new Date(item.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</time></div>{item.detail && <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{item.detail}</p>}</div></div>; return item.href ? <Link key={item.id} to={item.href}>{content}</Link> : <div key={item.id}>{content}</div>; })}</div><Link to="/journal" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary">See all saved history <ArrowRight className="h-4 w-4" /></Link></section>

        <MonthInReview /><WeeklyFeedbackStrip /><PrivacyNote />
      </>}
    </div></main><MobileBottomNav />
  </div>;
}

function SectionHeading({ number, title, subtitle }: { number: string; title: string; subtitle: string }) { return <div className="grid grid-cols-[32px_1fr] gap-3"><p className="pt-1 text-xs text-muted-foreground">{number}</p><div><h2 className="font-display text-2xl">{title}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{subtitle}</p></div></div>; }
function Learning({ text }: { text: string }) { return <p className="mt-4 rounded-lg border border-dashed border-border px-4 py-4 text-sm leading-6 text-muted-foreground">{text}</p>; }