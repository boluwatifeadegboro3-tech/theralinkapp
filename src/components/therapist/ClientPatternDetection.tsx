import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Brain, TrendingDown, TrendingUp, Minus, Activity, CalendarDays, Clock, Tag, Zap, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { buildTherapistPatternSummary } from '@/lib/patternAnalysis';

interface CheckIn {
  mood_int: number;
  stress_int: number;
  feeling_tags: string[] | null;
  created_at: string;
}

interface ClientPatternDetectionProps {
  checkIns: CheckIn[];
  clientName: string;
}

/**
 * Therapist-facing patterns. Each row is a count or average from the
 * client's own check-ins, so it can be quoted in session without guessing.
 */
export function ClientPatternDetection({ checkIns, clientName }: ClientPatternDetectionProps) {
  const { t } = useTranslation('therapist');
  const s = useMemo(() => buildTherapistPatternSummary(checkIns), [checkIns]);
  const k = (key: string, fallback: string, opts: Record<string, unknown> = {}) =>
    t(`clientPatternDetection.${key}`, { defaultValue: fallback, name: clientName, ...opts });

  const header = (
    <CardHeader className="pb-2 pt-4 px-4">
      <CardTitle className="text-sm flex items-center gap-2">
        <Brain className="h-4 w-4 text-primary" />
        {t('clientPatternDetection.title')}
      </CardTitle>
      {s.total >= 5 && (
        <p className="text-xs text-muted-foreground">
          {k('basedOn', 'Based on {{total}} check-ins ({{recent}} in the last 14 days).', { total: s.total, recent: s.recent14 })}
        </p>
      )}
    </CardHeader>
  );

  if (s.total < 5) {
    return (
      <Card>
        {header}
        <CardContent className="px-4 pb-4">
          <p className="text-sm text-muted-foreground">
            {t('clientPatternDetection.needMoreCheckins', { name: clientName, count: s.total })}
          </p>
        </CardContent>
      </Card>
    );
  }

  type Row = { id: string; icon: React.ElementType; tone: 'concern' | 'neutral' | 'positive'; text: string };
  const rows: Row[] = [];
  if (s.moodTrend) {
    const { recentAvg, priorAvg, direction } = s.moodTrend;
    rows.push({
      id: 'trend',
      icon: direction === 'down' ? TrendingDown : direction === 'up' ? TrendingUp : Minus,
      tone: direction === 'down' ? 'concern' : direction === 'up' ? 'positive' : 'neutral',
      text: direction === 'down'
        ? k('trendDown', 'Mood averaged {{recent}}/10 this week, down from {{prior}} in the weeks before.', { recent: recentAvg, prior: priorAvg })
        : direction === 'up'
          ? k('trendUp', 'Mood averaged {{recent}}/10 this week, up from {{prior}} in the weeks before.', { recent: recentAvg, prior: priorAvg })
          : k('trendSteady', 'Mood steady: {{recent}}/10 this week vs {{prior}} before.', { recent: recentAvg, prior: priorAvg }),
    });
  }
  if (s.lowMood) rows.push({ id: 'low', icon: AlertTriangle, tone: 'concern', text: k('lowMood', 'Mood was 3/10 or lower on {{count}} of {{of}} check-ins.', s.lowMood) });
  if (s.highStress) rows.push({ id: 'stress', icon: Activity, tone: s.highStress.count / s.highStress.of >= 0.4 ? 'concern' : 'neutral', text: k('highStress', 'Stress was 7/10 or higher on {{count}} of {{of}} check-ins.', s.highStress) });
  if (s.stressLinkedToLowMood) rows.push({ id: 'link', icon: Zap, tone: 'neutral', text: k('stressLink', 'Higher stress days were consistently lower mood days.') });
  if (s.bestDay && s.worstDay) rows.push({ id: 'days', icon: CalendarDays, tone: 'neutral', text: k('days', 'Lowest on {{worst}}s (avg {{worstAvg}}), highest on {{best}}s (avg {{bestAvg}}).', { worst: s.worstDay.day, worstAvg: s.worstDay.avg, best: s.bestDay.day, bestAvg: s.bestDay.avg }) });
  if (s.weekendVsWeekday === 'better-weekends') rows.push({ id: 'wk', icon: CalendarDays, tone: 'neutral', text: k('betterWeekends', 'Mood is higher at weekends than on weekdays.') });
  if (s.weekendVsWeekday === 'better-weekdays') rows.push({ id: 'wk', icon: CalendarDays, tone: 'neutral', text: k('betterWeekdays', 'Mood is higher on weekdays than at weekends.') });
  if (s.preferredCheckInTime) rows.push({ id: 'time', icon: Clock, tone: 'neutral', text: k(`time_${s.preferredCheckInTime}`, `Usually checks in during the ${s.preferredCheckInTime}.`) });

  const toneClass = { concern: 'text-destructive', positive: 'text-primary', neutral: 'text-muted-foreground' } as const;

  return (
    <Card>
      {header}
      <CardContent className="px-4 pb-4 space-y-4">
        {rows.length === 0 && s.recurringFeelings.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('clientPatternDetection.noPatterns')}</p>
        ) : (
          <ul className="space-y-2">
            {rows.map((r) => (
              <li key={r.id} className="flex items-start gap-2.5 text-sm">
                <r.icon className={`h-4 w-4 mt-0.5 shrink-0 ${toneClass[r.tone]}`} aria-hidden="true" />
                <span className="text-foreground leading-snug">{r.text}</span>
              </li>
            ))}
          </ul>
        )}

        {s.stressTriggers.length > 0 && (
          <div>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1.5">
              <Zap className="h-3.5 w-3.5 text-destructive" aria-hidden="true" /> {t('clientPatternDetection.highStressTriggers')}
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {s.stressTriggers.map((x) => (
                <li key={x.tag} className="rounded-full border border-destructive/30 bg-destructive/5 px-2.5 py-0.5 text-xs text-foreground">
                  {x.tag} <span className="text-muted-foreground">· {k('triggerCount', '{{count}} of {{of}} high-stress days', { count: x.count, of: x.highStressTotal })}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {s.recurringFeelings.length > 0 && (
          <div>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1.5">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" /> {t('clientPatternDetection.recurringFeelings')}
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {s.recurringFeelings.map((x) => (
                <li key={x.tag} className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-foreground">
                  {x.tag} <span className="text-muted-foreground">×{x.count}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
