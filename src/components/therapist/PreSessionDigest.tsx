import { useEffect, useState, useMemo } from 'react';
import { differenceInDays } from 'date-fns';
import { formatDistanceToNow, format } from '@/lib/dateFormat';
import { Activity, Brain, Moon, Battery, TrendingUp, TrendingDown, Minus, Sparkles, Quote } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { formatFeelingTag } from '@/lib/checkin/tagLabels';

interface CheckInRow {
  id: string;
  mood_int: number;
  stress_int: number;
  sleep_quality_int: number | null;
  energy_level_int: number | null;
  feeling_tags: string[] | null;
  reflection_text: string | null;
  created_at: string;
  window_start: string;
  has_prior_session: boolean;
}

interface PreSessionDigestProps {
  clientId: string;
  hasNextSession: boolean;
}

const avg = (nums: number[]) =>
  nums.length ? +(nums.reduce((s, n) => s + n, 0) / nums.length).toFixed(1) : null;

const slope = (values: number[]) => {
  // Simple linear slope using first vs last half avg
  if (values.length < 2) return 0;
  const mid = Math.floor(values.length / 2);
  const firstHalf = values.slice(0, mid);
  const secondHalf = values.slice(mid);
  const a = firstHalf.reduce((s, n) => s + n, 0) / firstHalf.length;
  const b = secondHalf.reduce((s, n) => s + n, 0) / secondHalf.length;
  return b - a;
};

const trendWord = (delta: number, inverted = false) => {
  // inverted=true for stress (lower is better)
  const threshold = 0.4;
  if (Math.abs(delta) < threshold) return 'stable';
  if (delta > 0) return inverted ? 'rising' : 'improving';
  return inverted ? 'easing' : 'declining';
};

const Sparkline = ({ values }: { values: number[] }) => {
  if (values.length < 2) return null;
  const w = 160, h = 32, pad = 4;
  const min = 1, max = 10;
  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / (max - min)) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0">
      <polyline points={pts} fill="none" stroke="hsl(var(--primary))" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export function PreSessionDigest({ clientId, hasNextSession }: PreSessionDigestProps) {
  const { user } = useAuth();
  const [rows, setRows] = useState<CheckInRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !clientId) return;
    setLoading(true);
    (supabase as any).rpc('get_client_checkins_since_last_session', {
      p_therapist_id: user.id,
      p_client_id: clientId,
    }).then(({ data }: { data: CheckInRow[] | null }) => {
      setRows(data || []);
      setLoading(false);
    });
  }, [user, clientId]);

  const summary = useMemo(() => {
    if (!rows.length) return null;
    const ordered = [...rows].sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at));
    const moods = ordered.map(r => r.mood_int);
    const stresses = ordered.map(r => r.stress_int);
    const sleeps = ordered.map(r => r.sleep_quality_int).filter((v): v is number => v != null);
    const energies = ordered.map(r => r.energy_level_int).filter((v): v is number => v != null);

    const tagCounts: Record<string, number> = {};
    ordered.forEach(r => (r.feeling_tags || []).forEach(t => { tagCounts[t] = (tagCounts[t] || 0) + 1; }));
    const topTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 3);

    const notable = ordered
      .filter(r => r.mood_int <= 3 || r.stress_int >= 8 || (r.reflection_text?.length ?? 0) >= 80)
      .filter(r => r.reflection_text && r.reflection_text.trim().length > 0)
      .slice(-3)
      .reverse();

    const windowStart = ordered[0].window_start ? new Date(ordered[0].window_start) : new Date(ordered[0].created_at);
    const days = Math.max(1, differenceInDays(new Date(), windowStart));
    const hasPrior = ordered[0].has_prior_session;

    return {
      ordered,
      avgMood: avg(moods),
      avgStress: avg(stresses),
      avgSleep: avg(sleeps),
      avgEnergy: avg(energies),
      moodSlope: slope(moods),
      stressSlope: slope(stresses),
      sleepSlope: sleeps.length >= 2 ? slope(sleeps) : 0,
      topTags,
      notable,
      days,
      hasPrior,
      windowStart,
      moods,
    };
  }, [rows]);

  // Visibility rule: show when next session exists OR when ≥3 check ins in window
  if (loading) {
    return <Skeleton className="h-32 w-full rounded-xl" />;
  }
  if (!summary || (!hasNextSession && rows.length < 3)) return null;

  const headerLabel = summary.hasPrior ? 'Since last session' : 'Since you connected';

  const trendBits: string[] = [];
  trendBits.push(`Mood ${trendWord(summary.moodSlope)}`);
  trendBits.push(`stress ${trendWord(summary.stressSlope, true)}`);
  if (summary.avgSleep !== null) trendBits.push(`sleep ${trendWord(summary.sleepSlope)}`);

  const Stat = ({
    icon: Icon, label, value, suffix, slopeVal, inverted,
  }: { icon: any; label: string; value: number | null; suffix: string; slopeVal?: number; inverted?: boolean }) => {
    if (value === null) return null;
    const arrow = slopeVal === undefined ? null
      : Math.abs(slopeVal) < 0.4 ? <Minus className="h-3 w-3" />
      : (slopeVal > 0) === !inverted ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />;
    const arrowColor = slopeVal === undefined || Math.abs(slopeVal) < 0.4 ? 'text-muted-foreground'
      : (slopeVal > 0) === !inverted ? 'text-[hsl(var(--success,142_70%_45%))]' : 'text-destructive';
    return (
      <div className="rounded-lg bg-background/60 border border-border/40 p-2.5">
        <div className="flex items-center gap-1.5 mb-1">
          <Icon className="h-3 w-3 text-muted-foreground" />
          <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">{label}</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-lg font-bold text-foreground">{value}</span>
          <span className="text-xs text-muted-foreground">{suffix}</span>
          {arrow && <span className={`ml-auto ${arrowColor}`}>{arrow}</span>}
        </div>
      </div>
    );
  };

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/[0.04] to-primary/[0.02]">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          Before your session Digest
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          {headerLabel}. {summary.days} {summary.days === 1 ? 'day' : 'days'}, {rows.length} check-{rows.length === 1 ? 'in' : 'ins'}
        </p>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-3">
        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Stat icon={Activity} label="Mood" value={summary.avgMood} suffix="/10" slopeVal={summary.moodSlope} />
          <Stat icon={Brain} label="Stress" value={summary.avgStress} suffix="/10" slopeVal={summary.stressSlope} inverted />
          <Stat icon={Moon} label="Sleep" value={summary.avgSleep} suffix="/5" slopeVal={summary.sleepSlope} />
          <Stat icon={Battery} label="Energy" value={summary.avgEnergy} suffix="/5" />
        </div>

        {/* Trend summary */}
        <p className="text-xs text-foreground/80 capitalize">{trendBits.join(' · ')}</p>

        {/* Sparkline */}
        {summary.moods.length >= 2 && (
          <div className="flex items-center gap-2">
            <Sparkline values={summary.moods} />
            <span className="text-[10px] text-muted-foreground">Mood across window</span>
          </div>
        )}

        {/* Top tags */}
        {summary.topTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {summary.topTags.map(([tag, count]) => (
              <Badge key={tag} variant="secondary" className="text-[10px] px-2 py-0 h-5">
                {formatFeelingTag(tag)} ×{count}
              </Badge>
            ))}
          </div>
        )}

        {/* Notable reflections */}
        {summary.notable.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-border/40">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium flex items-center gap-1">
              <Quote className="h-3 w-3" /> Notable reflections
            </p>
            {summary.notable.map(r => (
              <div key={r.id} className="text-xs text-foreground/85 italic leading-snug">
                "{(r.reflection_text || '').slice(0, 140)}{(r.reflection_text || '').length > 140 ? '…' : ''}"
                <span className="not-italic text-[10px] text-muted-foreground ml-1">. {format(new Date(r.created_at), 'MMM d')}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
