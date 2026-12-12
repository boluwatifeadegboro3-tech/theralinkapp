import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useClientWellbeing } from '@/hooks/useClientWellbeing';
import { bandFor100, bandLabel, bandStyle } from '@/lib/wellbeingBands';

// Reuses the exact same queries ClientDetailSheet.tsx already runs for
// this data (get_client_checkins_for_therapist /
// get_client_risk_flags_for_therapist RPCs + a direct clinical_assessments
// select) rather than writing new ones, so a therapist writing a note in
// the Workspace's clinical tab doesn't have to leave it and reopen
// ClientDetailSheet just to see the same context. Pure read — no write
// path of any kind lives here.

interface CheckInRow {
  id: string;
  mood_int: number | null;
  stress_int: number | null;
  sleep_quality_int?: number | null;
  energy_level_int?: number | null;
  feeling_tags?: string[] | null;
  reflection_text?: string | null;
  created_at: string;
}


interface RiskFlagRow {
  id: string;
  reason: string;
  resolved: boolean;
  created_at: string;
}

interface WorkspaceClinicalContextProps {
  clientUserId: string;
  clientName?: string;
}

export function WorkspaceClinicalContext({ clientUserId, clientName }: WorkspaceClinicalContextProps) {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const [loading, setLoading] = useState(true);
  const [checkIns, setCheckIns] = useState<CheckInRow[]>([]);
  const [riskFlags, setRiskFlags] = useState<RiskFlagRow[]>([]);
  const { data: wellbeing } = useClientWellbeing(clientUserId);

  useEffect(() => {
    if (!user || !clientUserId) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- must show the loading state immediately on client switch, before the async fetch below starts
    setLoading(true);

    const fetchAll = async () => {
      const [checkInsRes, flagsRes] = await Promise.all([
        supabase.rpc('get_client_checkins_for_therapist', {
          p_therapist_id: user.id,
          p_client_id: clientUserId,
          p_limit: 10,
        }),
        supabase.rpc('get_client_risk_flags_for_therapist', {
          p_therapist_id: user.id,
          p_client_id: clientUserId,
        }),
      ]);
      if (cancelled) return;
      setCheckIns((checkInsRes.data as CheckInRow[]) || []);
      setRiskFlags(((flagsRes.data as RiskFlagRow[]) || []).slice(0, 10));
      setLoading(false);
    };

    fetchAll();
    return () => { cancelled = true; };
  }, [user, clientUserId]);

  const openFlags = riskFlags.filter((f) => !f.resolved);
  const recentResolvedFlags = riskFlags.filter((f) => f.resolved).slice(0, 3);
  const shownFlags = [...openFlags, ...recentResolvedFlags].slice(0, 5);

  // Last seven check-ins, oldest first, for the small mood bars.
  const recent = checkIns.slice(0, 7).reverse();
  const tagCounts = new Map<string, number>();
  for (const ci of checkIns.slice(0, 7)) for (const tag of ci.feeling_tags ?? []) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  const topFeelings = [...tagCounts.entries()].sort((x, y) => y[1] - x[1]).slice(0, 2).map(([tag]) => tag.replace(/[_-]+/g, ' '));
  const latestReflection = checkIns.find((ci) => ci.reflection_text?.trim());
  const card = 'rounded-[20px] border border-card-border bg-card px-5 py-5';
  const cardTitle = 'flex items-center justify-between gap-2 text-[14.5px] font-semibold text-foreground';
  return (
    <section aria-labelledby="clinical-context-title" className="space-y-4">
      <h2 id="clinical-context-title" className="px-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {t('workspace.clinicalContext.kicker', 'Since last session · read only')}
        <span className="sr-only"> {clientName ? `(${clientName})` : ''}</span>
      </h2>
      {loading ? (
        <div className="space-y-2" aria-label={t('workspace.clinicalContext.loading')}>
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-[18px]" />)}
        </div>
      ) : (
        <>
          {/* Wellbeing: all five ratings, the same score the client sees */}
          <div className={card}>
            <h3 className={cardTitle}>{t('workspace.clinicalContext.wellbeingTitle', 'Wellbeing')}<span className="text-[12.5px] font-normal text-muted-foreground">{t('workspace.clinicalContext.last14', 'Last 14 days')}</span></h3>
            {!wellbeing || wellbeing.score === null ? (
              <p className="mt-2 text-sm text-muted-foreground">{t('workspace.clinicalContext.wellbeingNotYet', 'Shown once they have rated all five areas on three different days.')}</p>
            ) : (
              <>
                <div className="mt-2 flex flex-wrap items-end gap-x-3 gap-y-1">
                  <p className="font-display text-[34px] leading-none text-foreground">{wellbeing.score}<span className="text-[15px] text-muted-foreground">/100</span></p>
                  <span className="mb-1 rounded-full px-2.5 py-0.5 text-[12px] font-semibold" style={bandStyle(bandFor100(wellbeing.score))}>{bandLabel(t, bandFor100(wellbeing.score))}</span>
                  {wellbeing.change !== null && wellbeing.change !== 0 && (
                    <span className={`mb-1 text-[12.5px] font-semibold ${wellbeing.change > 0 ? 'text-forest' : 'text-secondary'}`}>
                      {t('workspace.clinicalContext.wellbeingChange', '{{sign}}{{n}} on last week', { sign: wellbeing.change > 0 ? '+' : '−', n: Math.abs(wellbeing.change) })}
                    </span>
                  )}
                </div>
                <ul className="mt-4 space-y-2.5">
                  {wellbeing.dimensions.map((d) => (
                    <li key={d.key} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 text-[13px]">
                      <span className="text-foreground">{t(`workspace.clinicalContext.dim.${d.key}`, d.label)}</span>
                      <span className="font-semibold text-foreground">{d.value ?? '–'}</span>
                      <span aria-hidden="true" className="col-span-2 h-1.5 overflow-hidden rounded-full bg-muted">
                        <span className={`block h-full rounded-full ${d.value !== null && d.value < 40 ? 'bg-secondary/60' : 'bg-sage'}`} style={{ width: `${d.value ?? 0}%` }} />
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[12px] text-muted-foreground">{t('workspace.clinicalContext.wellbeingHow', 'Mood, stress, sleep, daily life and coping, each rated by them. Higher is better for every bar.')}</p>
              </>
            )}
          </div>

          {/* Check-ins: last seven moods as small bars */}
          <div className={card}>
            <h3 className={cardTitle}>{t('workspace.clinicalContext.moodTitle', 'Mood at each check-in')}{recent.length > 0 && <span className="text-[12.5px] font-semibold text-forest">{t('workspace.clinicalContext.lastN', { count: recent.length, defaultValue: 'Last {{count}}' })}</span>}</h3>
            {recent.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">{t('workspace.clinicalContext.noCheckIns')}</p>
            ) : (
              <>
                <ul className="mt-3 flex h-[110px] items-end gap-1.5" aria-label={t('workspace.clinicalContext.moodBarsAria', 'Mood at each check-in, out of 10')}>
                  {recent.map((ci) => {
                    const mood = ci.mood_int;
                    const low = mood != null && mood <= 4;
                    return (
                      <li key={ci.id} className="flex min-w-0 flex-1 flex-col items-center text-center">
                        <span aria-hidden="true" className={`w-full rounded-md ${low ? "bg-secondary/30" : "bg-sage-pale"}`} style={{ height: `${Math.max(6, (mood ?? 0) * 7)}px` }} />
                        <span className="mt-1 text-[12.5px] font-semibold text-foreground">{mood ?? '–'}</span>
                        <span className="text-[11px] text-muted-foreground">{format(new Date(ci.created_at), 'EEE')}</span>
                      </li>
                    );
                  })}
                </ul>
                {topFeelings.length > 0 && (
                  <p className="mt-2.5 border-t border-border pt-2 text-[12.5px] text-muted-foreground">
                    {t('workspace.clinicalContext.topFeelings', 'Most-chosen feelings:')} <span className="font-semibold capitalize text-foreground">{topFeelings.join(', ')}</span>
                  </p>
                )}
                {latestReflection?.reflection_text && (
                  <p className="mt-2 rounded-xl bg-muted/50 px-3 py-2 text-[13px] leading-relaxed text-foreground">
                    <span className="block text-[11px] text-muted-foreground">{t('workspace.clinicalContext.theyWrote', 'They wrote, {{date}}', { date: format(new Date(latestReflection.created_at), 'd MMM') })}</span>
                    {latestReflection.reflection_text}
                  </p>
                )}
              </>
            )}
          </div>

          {/* Safety flags */}
          <div className={card}>
            <h3 className={cardTitle}>{t('workspace.clinicalContext.safetyTitle', 'Safety flags')}</h3>
            {shownFlags.length === 0 ? (
              <p className="mt-2 flex items-center gap-2 text-sm text-foreground"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-sage" />{t('workspace.clinicalContext.noRiskFlags')}</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {shownFlags.map((f) => (
                  <li key={f.id} className="flex items-start gap-2.5 text-[13.5px]">
                    {f.resolved ? <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />}
                    <span className="min-w-0 flex-1">
                      <span className={`block ${f.resolved ? 'text-muted-foreground' : 'font-medium text-foreground'}`}>{f.reason}</span>
                      <span className="text-[11.5px] text-muted-foreground">
                        {f.resolved ? t('workspace.clinicalContext.resolvedFlag') : t('workspace.clinicalContext.openFlag')} · {formatDistanceToNow(new Date(f.created_at), { addSuffix: true })}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </section>
  );
}
