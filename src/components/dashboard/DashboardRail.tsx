import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { startOfWeek, addDays, isSameDay, subDays, startOfDay } from 'date-fns';
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Check, ChevronRight, Sprout, Wrench, MessageCircle, BookOpen } from 'lucide-react';
import { format } from '@/lib/dateFormat';

interface CheckInLite { created_at: string; mood_int?: number | null }

/**
 * Desktop (xl+) right rail for the client home. Everything here is drawn
 * from the person's own check-ins; with too little data each card says so
 * plainly instead of drawing a made-up trend.
 */
export function DashboardRail({ checkIns, loading }: { checkIns: CheckInLite[]; loading?: boolean }) {
  return (
    <>
      <SteadinessCard checkIns={checkIns} loading={loading} />
      <ThisWeekCard checkIns={checkIns} loading={loading} />
      <QuoteCard />
    </>
  );
}

function SteadinessCard({ checkIns, loading }: { checkIns: CheckInLite[]; loading?: boolean }) {
  const { t } = useTranslation('dashboard');
  const points = useMemo(() => {
    const today = startOfDay(new Date());
    return Array.from({ length: 7 }).map((_, i) => {
      const day = subDays(today, 6 - i);
      const moods = checkIns
        .filter((c) => c.mood_int != null && isSameDay(new Date(c.created_at), day))
        .map((c) => c.mood_int as number);
      const avg = moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : null;
      return { label: format(day, 'EEE'), mood: avg };
    });
  }, [checkIns]);
  const recorded = points.filter((p) => p.mood != null).length;

  return (
    <section className="rounded-3xl border border-card-border bg-card p-5" aria-labelledby="rail-steadiness">
      <div className="flex items-baseline justify-between">
        <h2 id="rail-steadiness" className="font-display text-lg text-foreground">{t('rail.steadiness', 'Steadiness')}</h2>
        <span className="text-xs text-muted-foreground">{t('rail.last7', 'Last 7 days')}</span>
      </div>
      {loading ? (
        <div className="mt-4 h-28 rounded-2xl bg-muted/60 animate-pulse" aria-hidden />
      ) : recorded >= 2 ? (
        <>
          <div className="mt-3 h-28 -mx-1" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ top: 6, right: 4, bottom: 0, left: 4 }}>
                <defs>
                  <linearGradient id="railMood" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--sage))" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="hsl(var(--sage))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis hide domain={[1, 10]} />
                <Area type="monotone" dataKey="mood" connectNulls stroke="hsl(var(--forest))" strokeWidth={2} fill="url(#railMood)" dot={{ r: 2.5, fill: 'hsl(var(--forest))' }} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {t('rail.steadinessNote', { count: recorded, defaultValue: 'Drawn from {{count}} days you checked in.' })}
          </p>
        </>
      ) : (
        <p className="mt-4 rounded-2xl bg-sage-pale/60 px-4 py-5 text-sm leading-relaxed text-muted-foreground">
          {t('rail.steadinessEmpty', 'Check in on two different days and your steadiness line will start to show here.')}
        </p>
      )}
    </section>
  );
}

function ThisWeekCard({ checkIns, loading }: { checkIns: CheckInLite[]; loading?: boolean }) {
  const { t } = useTranslation('dashboard');
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const labels = t('heroGreeting.dayLabels', { returnObjects: true }) as string[];
  const days = Array.from({ length: 7 }).map((_, i) => {
    const date = addDays(weekStart, i);
    return { checked: checkIns.some((c) => isSameDay(new Date(c.created_at), date)), isToday: isSameDay(date, today) };
  });
  const weekCount = days.filter((d) => d.checked).length;

  const links = [
    { to: '/toolkit', icon: Wrench, label: t('rail.toolkit', 'Toolkit exercises') },
    { to: '/thera', icon: MessageCircle, label: t('rail.conversations', 'Supportive conversations') },
    { to: '/library', icon: BookOpen, label: t('rail.library', 'Library resources') },
  ];

  return (
    <section className="rounded-3xl border border-card-border bg-card p-5" aria-labelledby="rail-week">
      <h2 id="rail-week" className="font-display text-lg text-foreground">{t('rail.thisWeek', 'This week')}</h2>
      <p className="text-xs text-muted-foreground">{t('rail.smallSteps', 'Small steps add up.')}</p>
      <div className="mt-4 flex items-center justify-between">
        {days.map((d, i) => (
          <div
            key={i}
            className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-medium ${
              loading ? 'bg-muted animate-pulse' :
              d.checked ? 'bg-forest text-forest-foreground' : d.isToday ? 'border border-forest/40 text-forest' : 'border border-card-border text-muted-foreground'
            }`}
            aria-hidden="true"
          >
            {!loading && (d.checked ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : labels[i])}
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-foreground">
        {loading ? '\u00a0' : t('rail.weekCount', { count: weekCount, defaultValue: '{{count}} check-in days so far' })}
      </p>
      <ul className="mt-4 divide-y divide-border/60 border-t border-border/60">
        {links.map(({ to, icon: Icon, label }) => (
          <li key={to}>
            <Link to={to} className="flex items-center gap-3 py-3 text-sm text-foreground transition-colors hover:text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage-pale text-forest"><Icon className="h-4 w-4" aria-hidden="true" /></span>
              <span className="flex-1">{label}</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function QuoteCard() {
  const { t } = useTranslation('dashboard');
  return (
    <div className="relative overflow-hidden rounded-3xl bg-forest p-6 text-forest-foreground">
      <Sprout className="absolute -right-3 -bottom-3 h-24 w-24 text-forest-foreground/10" aria-hidden="true" />
      <p className="relative font-display text-xl leading-snug">
        {t('rail.quote', 'A calmer you helps a brighter tomorrow.')}
      </p>
      <p className="relative mt-3 text-xs text-forest-foreground/70">Theralink</p>
    </div>
  );
}

/** Minimal home card: one dot per day this week, filled on days you checked in. */
export function WeekDotsCard({ checkIns, loading }: { checkIns: CheckInLite[]; loading?: boolean }) {
  const { t } = useTranslation('dashboard');
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }).map((_, i) => {
    const date = addDays(weekStart, i);
    return {
      date,
      checked: checkIns.some((c) => isSameDay(new Date(c.created_at), date)),
      isToday: isSameDay(date, today),
    };
  });
  const weekCount = days.filter((d) => d.checked).length;
  return (
    <section className="h-full rounded-3xl border border-card-border/70 bg-card p-6" aria-labelledby="home-week">
      <h2 id="home-week" className="font-display text-[24px] leading-tight text-foreground">{t('rail.thisWeek', 'This week')}</h2>
      <p className="mt-1 text-[14px] text-muted-foreground">
        {loading ? '\u00a0' : t('rail.weekCount', { count: weekCount, defaultValue: '{{count}} check-in days so far' })}
      </p>
      <ol className="mt-5 grid grid-cols-7 gap-1">
        {days.map((d, i) => (
          <li key={i} className="flex flex-col items-center gap-2">
            <span
              className={`block h-9 w-9 rounded-full transition-colors ${
                loading ? 'bg-muted animate-pulse' : d.checked ? 'bg-forest' : d.isToday ? 'border-2 border-forest/50 bg-card' : 'bg-muted'
              }`}
              aria-hidden="true"
            />
            <span className={`text-[12px] ${d.isToday ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
              {format(d.date, 'EEE')}
            </span>
            <span className="sr-only">{d.checked ? t('rail.checkedIn', 'checked in') : t('rail.notCheckedIn', 'no check-in')}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
