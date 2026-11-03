import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { subDays } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, TrendingUp, TrendingDown, Minus, Shield, AlertTriangle } from 'lucide-react';
import { formatFeelingTagWithEmoji } from '@/lib/checkin/tagLabels';
import { supabase } from '@/integrations/supabase/client';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  sleep_quality_int?: number | null;
  energy_level_int?: number | null;
  feeling_tags: string[] | null;
  created_at: string;
  reflection_text?: string | null;
}

interface Props {
  clientId: string;
}

type RangeKey = 7 | 30 | 90;
// Covers the widest range (90d) plus its own prior-period comparison window
// (another 90d back) — fetched once per client, independent of whatever
// range the therapist has selected, so switching to 90d shows real data
// instead of re-filtering a 30-day fetch down to itself.
const FETCH_WINDOW_DAYS = 180;

// Categorise feeling tags into risk vs protective signals for a quick clinical read.
const RISK_TAGS = new Set([
  'anxious', 'stressed', 'overwhelmed', 'angry', 'frustrated',
  'sad', 'lonely', 'hopeless', 'exhausted', 'tired', 'numb',
  'panicked', 'fearful', 'irritable', 'ashamed',
]);
const PROTECTIVE_TAGS = new Set([
  'calm', 'hopeful', 'grateful', 'content', 'focused', 'motivated',
  'connected', 'proud', 'rested', 'peaceful', 'energised', 'energized',
]);

function Sparkline({ values, color, max = 10 }: { values: number[]; color: string; max?: number }) {
  if (values.length === 0) return <div className="h-10 w-full" />;
  const w = 220;
  const h = 40;
  const step = values.length > 1 ? w / (values.length - 1) : 0;
  const points = values.map((v, i) => {
    const x = i * step;
    const y = h - (v / max) * h;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const areaPath = `M0,${h} L${points.split(' ').join(' L')} L${w},${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-10" preserveAspectRatio="none">
      <path d={areaPath} fill={color} fillOpacity={0.12} />
      <polyline points={points} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function trendArrow(delta: number | null) {
  if (delta === null || Math.abs(delta) < 0.3) return <Minus className="h-3.5 w-3.5 text-muted-foreground" />;
  return delta > 0
    ? <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
    : <TrendingDown className="h-3.5 w-3.5 text-amber-600" />;
}

export function ClientOverviewInsights({ clientId }: Props) {
  const { t } = useTranslation('therapist');
  const [range, setRange] = useState<RangeKey>(30);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- marking the fetch-on-mount below as in-flight before it starts
    setLoading(true);
    (async () => {
      const { data } = await supabase
        .from('check_ins')
        .select('id, mood_int, stress_int, sleep_quality_int, energy_level_int, feeling_tags, created_at, reflection_text')
        .eq('user_id', clientId)
        .eq('is_shared_with_therapist', true)
        .gte('created_at', subDays(new Date(), FETCH_WINDOW_DAYS).toISOString())
        .order('created_at', { ascending: true });
      if (!cancelled) {
        setCheckIns((data as CheckIn[]) ?? []);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [clientId]);

  const data = useMemo(() => {
    const cutoff = subDays(new Date(), range);
    const priorCutoff = subDays(cutoff, range);
    const inRange = checkIns.filter(c => new Date(c.created_at) >= cutoff);
    const priorRange = checkIns.filter(c => {
      const d = new Date(c.created_at);
      return d >= priorCutoff && d < cutoff;
    });

    const ordered = [...inRange].sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at));
    const moods = ordered.map(c => c.mood_int).filter(v => v != null);
    const stress = ordered.map(c => c.stress_int).filter(v => v != null);

    const avg = (arr: number[]) => arr.length ? arr.reduce((s, n) => s + n, 0) / arr.length : null;
    const moodAvg = avg(moods);
    const stressAvg = avg(stress);
    const priorMoodAvg = avg(priorRange.map(c => c.mood_int).filter(v => v != null));
    const priorStressAvg = avg(priorRange.map(c => c.stress_int).filter(v => v != null));

    const tagCounts = new Map<string, number>();
    let riskCount = 0;
    let protectiveCount = 0;
    inRange.forEach(c => {
      (c.feeling_tags || []).forEach(raw => {
        const t = raw.trim().toLowerCase();
        tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
        if (RISK_TAGS.has(t)) riskCount++;
        else if (PROTECTIVE_TAGS.has(t)) protectiveCount++;
      });
    });
    const themes = Array.from(tagCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const riskThemes = themes.filter(([t]) => RISK_TAGS.has(t)).slice(0, 4);
    const protectiveThemes = themes.filter(([t]) => PROTECTIVE_TAGS.has(t)).slice(0, 4);

    return {
      count: inRange.length,
      moods, stress,
      moodAvg, stressAvg,
      moodDelta: moodAvg != null && priorMoodAvg != null ? +(moodAvg - priorMoodAvg).toFixed(1) : null,
      stressDelta: stressAvg != null && priorStressAvg != null ? +(stressAvg - priorStressAvg).toFixed(1) : null,
      themes, riskThemes, protectiveThemes,
      riskCount, protectiveCount,
    };
  }, [checkIns, range]);

  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4 flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          {t('clientOverviewInsights.title')}
        </CardTitle>
        <div className="flex gap-1">
          {([7, 30, 90] as RangeKey[]).map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`text-[11px] px-2 py-0.5 rounded-full border transition ${
                range === r
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background text-muted-foreground border-border hover:text-foreground'
              }`}
            >
              {r}d
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-4">
        {loading ? (
          <div className="h-24 rounded-md bg-muted/40 animate-pulse" />
        ) : data.count === 0 ? (
          <p className="text-sm text-muted-foreground">{t('clientOverviewInsights.noData', { range })}</p>
        ) : (
          <>
            {/* Sparklines */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border bg-card p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] text-muted-foreground uppercase tracking-wide">{t('clientOverviewInsights.moodAvg')}</span>
                  <div className="flex items-center gap-1 text-xs font-medium">
                    {data.moodAvg?.toFixed(1) ?? '—'}
                    {trendArrow(data.moodDelta)}
                  </div>
                </div>
                <Sparkline values={data.moods} color="hsl(var(--primary))" />
                <p className="text-[10px] text-muted-foreground mt-1">
                  {data.moodDelta != null
                    ? t('clientOverviewInsights.vsPrior', { delta: `${data.moodDelta > 0 ? '+' : ''}${data.moodDelta}` })
                    : t('clientOverviewInsights.noPriorData')}
                </p>
              </div>
              <div className="rounded-lg border bg-card p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] text-muted-foreground uppercase tracking-wide">{t('clientOverviewInsights.stressAvg')}</span>
                  <div className="flex items-center gap-1 text-xs font-medium">
                    {data.stressAvg?.toFixed(1) ?? '—'}
                    {/* For stress, up = worse, so flip the arrow colour intent visually */}
                    {trendArrow(data.stressDelta != null ? -data.stressDelta : null)}
                  </div>
                </div>
                <Sparkline values={data.stress} color="hsl(var(--destructive))" />
                <p className="text-[10px] text-muted-foreground mt-1">
                  {data.stressDelta != null
                    ? t('clientOverviewInsights.vsPrior', { delta: `${data.stressDelta > 0 ? '+' : ''}${data.stressDelta}` })
                    : t('clientOverviewInsights.noPriorData')}
                </p>
              </div>
            </div>

            {/* Themes */}
            {data.themes.length > 0 && (
              <div>
                <p className="text-[11px] text-muted-foreground uppercase tracking-wide mb-1.5">{t('clientOverviewInsights.topThemes')}</p>
                <div className="flex flex-wrap gap-1.5">
                  {data.themes.map(([tag, n]) => (
                    <span
                      key={tag}
                      className="text-[11px] px-2 py-0.5 rounded-full bg-muted text-foreground/80"
                    >
                      {formatFeelingTagWithEmoji(t, tag)} · {n}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Risk vs protective */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3">
                <div className="flex items-center gap-1.5 text-xs font-medium text-destructive mb-1">
                  <AlertTriangle className="h-3.5 w-3.5" /> {t('clientOverviewInsights.riskSignals')}
                </div>
                <p className="text-[11px] text-muted-foreground">{t('clientOverviewInsights.mentions', { count: data.riskCount })}</p>
                {data.riskThemes.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {data.riskThemes.map(([tag]) => (
                      <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-destructive/10 text-destructive">
                        {formatFeelingTagWithEmoji(t, tag)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 mb-1">
                  <Shield className="h-3.5 w-3.5" /> {t('clientOverviewInsights.protectiveFactors')}
                </div>
                <p className="text-[11px] text-muted-foreground">{t('clientOverviewInsights.mentions', { count: data.protectiveCount })}</p>
                {data.protectiveThemes.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {data.protectiveThemes.map(([tag]) => (
                      <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700">
                        {formatFeelingTagWithEmoji(t, tag)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <p className="text-[10px] text-muted-foreground">
              {t('clientOverviewInsights.basedOn', { count: data.count, plural: data.count === 1 ? '' : 's', range })}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
