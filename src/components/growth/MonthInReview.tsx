import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useRef, useState } from 'react';
import { endOfMonth, startOfMonth, subMonths } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { Download, Share2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { shownWellbeingScore } from '@/lib/wellbeing';
import { bandFor100, bandLabel } from '@/lib/wellbeingBands';
import { useRealLifeInsights, type RealLifeMonth } from '@/hooks/useRealLifeInsights';
import { useSay } from '@/i18n/plain';

interface MonthStats {
  label: string;
  checkIns: number;
  wellbeingScore: number | null;
  previousWellbeingScore: number | null;
  bestStreak: number;
  topTags: string[];
  steadierDays: number;
  harderDays: number;
  direction: string;
  averages: { key: string; label: string; value: number | null; prev: number | null; higherIsBetter: boolean }[];
  weeks: { label: string; checkIns: number; avgMood: number | null }[];
  bestDay: { date: string; mood: number } | null;
  hardestDay: { date: string; mood: number } | null;
  toolsUsed: number;
  topTools: string[];
  actionsDone: number;
  actionsHelpful: number;
  activeDays: number;
  daysInMonth: number;
}

const CHECK_IN_FIELDS = 'mood_int, stress_int, sleep_quality_int, energy_level_int, feeling_tags, created_at, wellbeing_inputs';

/**
 * "Your month in review" — a shareable graphic summarising the last full
 * calendar month, narrative included. The card visible in the app (with the
 * "most present" feeling tags) is never exactly what gets captured for
 * sharing: a second, visually hidden copy — stripped of those tags and
 * carrying a plain "search theralinkapp.me" prompt instead, but otherwise
 * carrying the same stats and narrative content shown in-app — is rendered
 * off-screen purely so html2canvas has something to capture when the user
 * actually chooses to share or download it.
 */
export function MonthInReview() {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const { toast } = useToast();
  const shareCardRef = useRef<HTMLDivElement>(null);
  const [stats, setStats] = useState<MonthStats | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [sharing, setSharing] = useState(false);
  const real = useRealLifeInsights();
  const month = real.data?.month;
  const hasNarrative = !!month && (!!month.story || month.themes.length > 0 || month.helpedMost.length > 0);

  useEffect(() => {
    if (!user) return;
    const fetchMonth = async (month: Date) => {
      const start = startOfMonth(month);
      const end = endOfMonth(month);
      const prevStart = startOfMonth(subMonths(month, 1));
      // Same two activity/content signals useProgressStory.ts folds into its
      // score, fetched for the same windows, so this shareable card's number
      // matches Growth.tsx's hero card for the same period.
      const [{ data }, { data: prevData }, { data: actionData }, { data: prevActionData }, { data: memoryData }, { data: prevMemoryData }, { data: toolData }] = await Promise.all([
        supabase.from('check_ins').select(CHECK_IN_FIELDS).eq('user_id', user.id)
          .gte('created_at', start.toISOString()).lte('created_at', end.toISOString())
          .order('created_at', { ascending: true }),
        supabase.from('check_ins').select(CHECK_IN_FIELDS).eq('user_id', user.id)
          .gte('created_at', prevStart.toISOString()).lt('created_at', start.toISOString()),
        supabase.from('action_completions' as any).select('found_helpful').eq('user_id', user.id)
          .gte('completed_at', start.toISOString()).lte('completed_at', end.toISOString()),
        supabase.from('action_completions' as any).select('found_helpful').eq('user_id', user.id)
          .gte('completed_at', prevStart.toISOString()).lt('completed_at', start.toISOString()),
        supabase.from('user_memory_facts' as any).select('kind').eq('user_id', user.id).eq('user_forgotten', false)
          .gte('last_seen_at', start.toISOString()).lte('last_seen_at', end.toISOString()),
        supabase.from('user_memory_facts' as any).select('kind').eq('user_id', user.id).eq('user_forgotten', false)
          .gte('last_seen_at', prevStart.toISOString()).lt('last_seen_at', start.toISOString()),
        supabase.from('user_tool_entries').select('tool_type').eq('user_id', user.id)
          .not('completed_at', 'is', null)
          .gte('completed_at', start.toISOString()).lte('completed_at', end.toISOString()),
      ]);
      return {
        data, prevData,
        actions: (actionData?? []) as unknown as { found_helpful: boolean | null }[],
        prevActions: (prevActionData?? []) as unknown as { found_helpful: boolean | null }[],
        memoryFacts: (memoryData?? []) as unknown as { kind: string }[],
        prevMemoryFacts: (prevMemoryData?? []) as unknown as { kind: string }[],
        tools: (toolData ?? []) as { tool_type: string }[],
      };
    };
    const load = async () => {
      // Last full month first; if it's too sparse, show this month so far
      // instead of an empty panel.
      let lastMonth = subMonths(new Date(), 1);
      let { data, prevData, actions, prevActions, memoryFacts, prevMemoryFacts, tools } = await fetchMonth(lastMonth);
      if (!data || data.length < 3) {
        lastMonth = new Date();
        ({ data, prevData, actions, prevActions, memoryFacts, prevMemoryFacts, tools } = await fetchMonth(lastMonth));
      }

      if (!data || data.length < 1) { setLoaded(true); return; }

      const moods = data.map((c) => c.mood_int).filter((m): m is number => typeof m === 'number');

      // Longest run of consecutive days with a check-in
      const days = new Set(data.map((c) => c.created_at.slice(0, 10)));
      let bestStreak = 0;
      let run = 0;
      let prev: number | null = null;
      [...days].sort().forEach((d) => {
        const time = new Date(d + 'T00:00:00Z').getTime();
        run = prev !== null && time - prev === 86400000 ? run + 1 : 1;
        prev = time;
        bestStreak = Math.max(bestStreak, run);
      });

      const tagCounts = new Map<string, number>();
      data.forEach((c) => (c.feeling_tags || []).forEach((tag: string) => tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1)));
      const topTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([tag]) => tag);

      const avg = (rows: any[] | null | undefined, f: string) => {
        const v = (rows ?? []).map((r) => r[f]).filter((n): n is number => typeof n === 'number');
        return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null;
      };
      const averages = [
        { key: 'mood_int', label: 'Mood', higherIsBetter: true },
        { key: 'sleep_quality_int', label: 'Sleep', higherIsBetter: true },
        { key: 'energy_level_int', label: 'Energy', higherIsBetter: true },
        { key: 'stress_int', label: 'Stress', higherIsBetter: false },
      ].map((a) => ({ ...a, value: avg(data, a.key), prev: avg(prevData, a.key) }))
        .filter((a) => a.value !== null);

      const monthStart = startOfMonth(lastMonth);
      const weeks = [0, 1, 2, 3, 4].map((i) => {
        const rows = data!.filter((c) => {
          const d = new Date(c.created_at).getDate();
          return Math.min(4, Math.floor((d - 1) / 7)) === i;
        });
        const from = i * 7 + 1;
        return { label: i === 4 ? `${from}+` : `${from}–${from + 6}`, checkIns: rows.length, avgMood: avg(rows, 'mood_int') };
      }).filter((w, i) => i < 4 || w.checkIns > 0 || endOfMonth(monthStart).getDate() > 28);

      const withMood = data.filter((c) => typeof c.mood_int === 'number');
      const best = withMood.reduce<any>((b, c) => (!b || c.mood_int! > b.mood_int ? c : b), null);
      const worst = withMood.reduce<any>((b, c) => (!b || c.mood_int! < b.mood_int ? c : b), null);

      const toolCounts = new Map<string, number>();
      (tools ?? []).forEach((x) => toolCounts.set(x.tool_type, (toolCounts.get(x.tool_type) || 0) + 1));
      const topTools = [...toolCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3)
        .map(([k]) => {
          const name = k.replace(/^moment[_-]?/i, '').replace(/cant/i, "can't").replace(/[_-]+/g, ' ').trim();
          return (name || k).replace(/^\w/, (c) => c.toUpperCase());
        });

      setStats({
        averages, weeks,
        bestDay: best && worst && best.mood_int !== worst.mood_int ? { date: format(new Date(best.created_at), 'EEE d MMM'), mood: best.mood_int } : null,
        hardestDay: best && worst && best.mood_int !== worst.mood_int ? { date: format(new Date(worst.created_at), 'EEE d MMM'), mood: worst.mood_int } : null,
        toolsUsed: (tools ?? []).length,
        topTools,
        actionsDone: actions.length,
        actionsHelpful: actions.filter((a) => a.found_helpful === true).length,
        activeDays: days.size,
        daysInMonth: endOfMonth(lastMonth).getDate(),
        label: format(lastMonth, 'MMMM yyyy'),
        checkIns: data.length,
        wellbeingScore: shownWellbeingScore(data),
        previousWellbeingScore: shownWellbeingScore(prevData ?? []),
        bestStreak,
        topTags,
        steadierDays: moods.filter((m) => m >= 7).length,
        harderDays: moods.filter((m) => m < 5).length,
        direction: moods.length >= 4 && moods.slice(-Math.ceil(moods.length / 2)).reduce((a, b) => a + b, 0) / Math.ceil(moods.length / 2) > moods.slice(0, Math.floor(moods.length / 2)).reduce((a, b) => a + b, 0) / Math.floor(moods.length / 2) + .4
          ? say('The later part of the month felt a little steadier.')
          : say('The month held a mix of lighter and harder moments.'),
      });
      setLoaded(true);
    };
    load();
  }, [user]);

  const handleShare = async () => {
    if (!shareCardRef.current || !stats) return;
    setSharing(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(shareCardRef.current, { scale: 2, backgroundColor: '#1c3327', logging: false });
      canvas.toBlob(async (blob) => {
        if (!blob) { setSharing(false); return; }
        const file = new File([blob], `theralink-${stats.label.replace(' ', '-').toLowerCase()}.png`, { type: 'image/png' });
        if (navigator.share && navigator.canShare?.({ files: [file] })) {
          try {
            await navigator.share({ title: say('My {{label}} on Theralink', { label: stats.label }), files: [file] });
          } catch (err) {
            // Closing the share sheet is a normal choice, not a failure.
            if (!(err instanceof DOMException && err.name === 'AbortError')) {
              toast({ title: t('progress.monthInReview.couldNotShare'), description: t('progress.monthInReview.tryScreenshot'), variant: 'destructive' });
            }
          }
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = file.name;
          a.click();
          URL.revokeObjectURL(url);
          toast({ title: t('progress.monthInReview.downloaded'), description: t('progress.monthInReview.downloadedDesc') });
        }
        setSharing(false);
      }, 'image/png');
    } catch {
      toast({ title: t('progress.monthInReview.couldNotShare'), description: t('progress.monthInReview.tryScreenshot'), variant: 'destructive' });
      setSharing(false);
    }
  };

  if (!loaded) {
    return (
      <div className="space-y-3">
        <div className="h-5 w-40 animate-pulse rounded bg-muted" />
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (!stats) {
    return (
      <p className="rounded-xl border border-dashed border-border px-4 py-4 text-sm leading-6 text-muted-foreground">
        {t('progress.monthInReview.notEnoughData')}
      </p>
    );
  }

  const delta = stats.wellbeingScore !== null && stats.previousWellbeingScore !== null
    ? stats.wellbeingScore - stats.previousWellbeingScore
    : null;

  return (
    <div className="space-y-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--neutral-caption)' }}>
        {t('progress.monthInReview.title')}
      </p>
      <p className="text-xs text-muted-foreground">{t('progress.monthInReview.subtitle')}</p>

      {/* In-app view: one continuous visual — the stats card flows straight
          into the narrative panel below it (same background, no gap) so the
          whole thing reads as one detailed graphic rather than a branded
          card followed by a separate plain-text block. Never captured for
          sharing: the off-screen twin further down stays stats-only. */}
      <div>
        <MonthCard stats={stats} delta={delta} t={t} showTags showCta={false} rounded={hasNarrative ? 'top' : 'all'} />
        {hasNarrative && <MonthNarrative month={month!} />}
      </div>

      <MonthDetails stats={stats} />

      {/* Off-screen twin used only for the exported image — stripped of feeling
          tags, with a search prompt in place of the "most present" line.
          Carries the same narrative panel shown in-app, so everything
          written in Month in Review is actually in the shared/downloaded
          image, not just the stats card. */}
      <div ref={shareCardRef} aria-hidden="true" className="pointer-events-none absolute -left-[9999px] top-0 w-[380px]">
        <MonthCard stats={stats} delta={delta} t={t} showTags={false} showCta rounded={hasNarrative ? 'top' : 'all'} />
        {hasNarrative && <MonthNarrative month={month!} />}
      </div>

      <button
        type="button"
        onClick={handleShare}
        disabled={sharing}
        className="inline-flex items-center gap-2 text-[13px] text-primary underline-offset-4 hover:underline disabled:opacity-50"
      >
        {sharing ? <BrandLoader className="h-3.5 w-3.5 animate-spin" /> : navigator.share ? <Share2 className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
        {sharing ? t('progress.monthInReview.preparing') : navigator.share ? t('progress.monthInReview.shareMonth') : t('progress.monthInReview.downloadImage')}
      </button>
    </div>
  );
}

interface MonthCardProps {
  stats: MonthStats;
  delta: number | null;
  t: TFunction<'dashboard'>;
  showTags: boolean;
  showCta: boolean;
  /** 'top' leaves the bottom square so MonthNarrative can sit flush beneath
   * it as one continuous card; 'all' (the off-screen share twin) stays a
   * standalone rounded card since nothing follows it. */
  rounded?: 'all' | 'top';
}

function MonthCard({ stats, delta, t, showTags, showCta, rounded = 'all' }: MonthCardProps) {
  const say = useSay();
  return (
    <div
      className={`px-6 py-6 text-[#f4efe4] ${rounded === 'top' ? 'rounded-t-2xl' : 'rounded-2xl'}`}
      style={{ background: 'linear-gradient(172deg, #234534 0%, #16281f 100%)', boxShadow: '0 18px 34px -18px rgba(20,30,24,0.5)' }}
    >
      <div className="flex items-center justify-between">
        <span className="font-display text-[17px] tracking-wide">
          Thera<span style={{ color: '#a9cbb9' }}>link</span>
        </span>
        <span className="text-[10.5px]" style={{ color: '#a7bcae' }}>{say(stats.label)}</span>
      </div>

      <h3 className="font-display mt-4 max-w-[23em] text-[22px] leading-snug">{stats.direction}</h3>

      {stats.wellbeingScore != null && (<>
      <div className="mt-6">
        {/* The number sits on its own line, in a line box tall enough for the
            serif digits' full descent — stacking the delta/label below (not
            baseline-aligned beside it) is what keeps a 52px numeral from
            visually colliding with whatever follows. */}
        <span className="font-display block text-[52px] leading-[1.15]">{stats.wellbeingScore ?? '—'}</span>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider" style={{ color: '#a7bcae' }}>{t('progress.monthInReview.wellbeingScore', { month: stats.label })}</p>
          {stats.wellbeingScore != null && (
            <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: 'rgba(255,255,255,0.09)', color: '#bcd9c6' }}>
              {bandLabel(t as any, bandFor100(stats.wellbeingScore))}
            </span>
          )}
          {delta !== null && delta !== 0 && (
            <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: 'rgba(255,255,255,0.09)', color: '#bcd9c6' }}>
              {delta > 0 ? '▲' : '▼'} {delta > 0 ? say('up from {{number}}', { number: stats.previousWellbeingScore ?? 0 }) : say('down from {{number}}', { number: stats.previousWellbeingScore ?? 0 })}
            </span>
          )}
        </div>
      </div>
      <p className="mt-3 max-w-[22em] text-[11px] leading-relaxed" style={{ color: '#8ba598' }}>{t('progress.monthInReview.scoreInfoShort', 'Out of 100, from your mood, sleep, energy and stress ratings.')}</p>
      </>)}

      <div className="mt-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.14)' }}>
        <StatRow label={t('progress.monthInReview.checkIns')} value={String(stats.checkIns)} />
        <StatRow label={t('progress.monthInReview.daysWithEntry', 'Days you checked in')} value={t('progress.monthInReview.ofDays', '{{count}} of {{total}}', { count: stats.activeDays, total: stats.daysInMonth })} />
        <StatRow label={t('progress.monthInReview.goodDays', 'Good days (mood 7 or more)')} value={String(stats.steadierDays)} />
        <StatRow label={t('progress.monthInReview.hardDays', 'Hard days (mood 4 or less)')} value={String(stats.harderDays)} />
      </div>

      {showTags && stats.topTags.length > 0 && (
        <p className="mt-4 text-[12px] leading-relaxed" style={{ color: '#cfe0d6' }}>
          <span className="mb-1 block text-[10.5px] uppercase tracking-wider" style={{ color: '#a7bcae' }}>{t('progress.monthInReview.mostPresent')}</span>
          {stats.topTags.map((tag, index) => (
            <span key={tag}>
              {index > 0 && ', '}
              <strong className="font-semibold text-white">{tag}</strong>
            </span>
          ))}
        </p>
      )}

      {showCta && (
        <div className="mt-5 rounded-xl py-3.5 text-center" style={{ background: '#f4efe4' }}>
          <span className="text-[13px] font-bold" style={{ color: 'hsl(var(--forest))', letterSpacing: '0.02em' }}>{t('progress.monthInReview.searchCta')}</span>
        </div>
      )}
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between border-b py-2.5" style={{ borderColor: 'rgba(255,255,255,0.14)' }}>
      <span className="text-[12.5px]" style={{ color: '#cfe0d6' }}>{label}</span>
      <span className="font-display text-[17px]">{value}</span>
    </div>
  );
}

/**
 * The narrative half of the month-in-review graphic — same dark card, no
 * gap, no border of its own — built from the evidence-based real-life
 * insights (progress-insights), so "well detailed" means actual quotes and
 * named things, not a generic recap. Rendered both in-app and inside the
 * off-screen share twin, so it's part of the shared/downloaded image too.
 */
function MonthNarrativeBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t pt-3 first:border-0 first:pt-0" style={{ borderColor: 'rgba(255,255,255,0.14)' }}>
      <p className="text-[10.5px] font-semibold uppercase tracking-wider" style={{ color: '#a7bcae' }}>{title}</p>
      <div className="mt-1.5 text-[13px] leading-6" style={{ color: '#dfe9e2' }}>{children}</div>
    </div>
  );
}

function MonthNarrative({ month: m }: { month: RealLifeMonth }) {
  const say = useSay();
  return (
    <div className="space-y-3 rounded-b-2xl px-6 pb-6 pt-1" style={{ background: '#16281f' }}>
      {m.story && <MonthNarrativeBlock title={say('How your month went')}>{m.story}</MonthNarrativeBlock>}
      {m.themes.length > 0 && (
        <MonthNarrativeBlock title={say('What your month was about')}>
          <ul className="flex flex-wrap gap-2">
            {m.themes.map((x) => (
              <li key={x} className="rounded-full px-3 py-1 text-xs" style={{ background: 'rgba(255,255,255,0.09)', color: '#bcd9c6' }}>{x}</li>
            ))}
          </ul>
        </MonthNarrativeBlock>
      )}
      {m.steadierDays && <MonthNarrativeBlock title={say('On your steadier days')}>{m.steadierDays}</MonthNarrativeBlock>}
      {m.harderDays && <MonthNarrativeBlock title={say('On your heavier days')}>{m.harderDays}</MonthNarrativeBlock>}
      {m.helpedMost.length > 0 && (
        <MonthNarrativeBlock title={say('What helped most')}>
          <ul className="list-disc space-y-1 pl-5">{m.helpedMost.map((x) => <li key={x}>{x}</li>)}</ul>
        </MonthNarrativeBlock>
      )}
      {m.toCarryForward && <MonthNarrativeBlock title={say('Worth carrying into next month')}>{m.toCarryForward}</MonthNarrativeBlock>}
      <p className="border-t pt-3 text-[11px]" style={{ borderColor: 'rgba(255,255,255,0.14)', color: '#8ba598' }}>{say('Built only from what you wrote in Theralink.')}</p>
    </div>
  );
}

/** Organised, evidence-only breakdown of the month: averages vs last month,
 * week by week, notable days and what was actually used. Anything without
 * data is simply left out — nothing is estimated. */
function Section({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <header className="flex items-baseline gap-3">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">{n}</span>
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-foreground">{title}</h4>
          {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
        </div>
      </header>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function MonthDetails({ stats: s }: { stats: MonthStats }) {
  const say = useSay();
  const maxWeek = Math.max(1, ...s.weeks.map((w) => w.checkIns));
  let n = 0;
  return (
    <div className="space-y-3">
      <p className="pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{say('The month in numbers')}</p>

      {s.averages.length > 0 && (
        <Section n={++n} title={say('How you felt on average')} hint={say('Compared with the month before. For stress, lower is easier.')}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {s.averages.map((a) => {
              const diff = a.prev !== null && a.value !== null ? Math.round((a.value - a.prev) * 10) / 10 : null;
              const better = diff !== null && diff !== 0 && (diff > 0) === a.higherIsBetter;
              return (
                <div key={a.key} className="rounded-xl bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">{say(a.label)}</p>
                  <p className="mt-1 text-xl font-semibold text-foreground">{a.value}<span className="text-xs font-normal text-muted-foreground"> /10</span></p>
                  <div className="mt-2 h-1 rounded-full bg-background">
                    <div className="h-1 rounded-full bg-primary" style={{ width: `${(a.value ?? 0) * 10}%` }} />
                  </div>
                  <p className={`mt-2 text-[11px] ${better ? 'text-primary' : 'text-muted-foreground'}`}>
                    {diff === null ? say('No earlier month') : diff === 0 ? say('Same as last month') : say(diff > 0 ? 'Up {{number}} on last month' : 'Down {{number}} on last month', { number: Math.abs(diff) })}
                  </p>
                </div>
              );
            })}
          </div>
        </Section>
      )}

      <Section n={++n} title={say('Week by week')} hint={say('You checked in on {{activeDays}} of {{daysInMonth}} days.', { activeDays: s.activeDays, daysInMonth: s.daysInMonth })}>
        <ul className="space-y-2.5">
          {s.weeks.map((w) => (
            <li key={w.label} className="grid grid-cols-[5rem_1fr_7.5rem] items-center gap-3 text-sm">
              <span className="text-muted-foreground">{say('Days {{label}}', { label: w.label })}</span>
              <div className="h-2 rounded-full bg-muted">
                <div className="h-2 rounded-full bg-primary/70" style={{ width: `${(w.checkIns / maxWeek) * 100}%` }} />
              </div>
              <span className="text-right text-xs text-muted-foreground">
                {say('Check-ins: {{number}}', { number: w.checkIns })}{w.avgMood !== null ? say(' · mood {{avgMood}}', { avgMood: w.avgMood }) : ''}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <div className="grid gap-3 sm:grid-cols-2">
        {(s.bestDay || s.hardestDay) && (
          <Section n={++n} title={say('Days that stood out')}>
            <dl className="space-y-3 text-sm">
              {s.bestDay && (<div><dt className="text-xs text-muted-foreground">{say('Lightest day')}</dt><dd className="mt-0.5 font-medium text-foreground">{say('{{date}} · mood {{mood}}/10', { date: s.bestDay.date, mood: s.bestDay.mood })}</dd></div>)}
              {s.hardestDay && (<div><dt className="text-xs text-muted-foreground">{say('Heaviest day')}</dt><dd className="mt-0.5 font-medium text-foreground">{say('{{date}} · mood {{mood}}/10', { date: s.hardestDay.date, mood: s.hardestDay.mood })}</dd></div>)}
            </dl>
          </Section>
        )}

        {(s.toolsUsed > 0 || s.actionsDone > 0) && (
          // eslint-disable-next-line no-useless-assignment -- last numbering increment in this list; the incremented value is read immediately as the n prop below
          <Section n={++n} title={say('What you did for yourself')}>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {s.toolsUsed > 0 && (<div><dt className="text-xs text-muted-foreground">{say('Tools completed')}</dt><dd className="mt-0.5 text-xl font-semibold text-foreground">{s.toolsUsed}</dd></div>)}
              {s.actionsDone > 0 && (<div><dt className="text-xs text-muted-foreground">{say('Steps taken')}</dt><dd className="mt-0.5 text-xl font-semibold text-foreground">{s.actionsDone}</dd>{s.actionsHelpful > 0 && <p className="text-[11px] text-primary">{say('{{actionsHelpful}} felt helpful', { actionsHelpful: s.actionsHelpful })}</p>}</div>)}
            </dl>
            {s.topTools.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {s.topTools.map((tool) => <span key={tool} className="rounded-full bg-muted px-2.5 py-1 text-xs text-foreground">{tool}</span>)}
              </div>
            )}
          </Section>
        )}
      </div>
    </div>
  );
}
