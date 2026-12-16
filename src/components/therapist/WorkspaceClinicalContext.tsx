import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, ChevronDown, ShieldCheck } from 'lucide-react';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { WorkspaceIntakeCard } from './WorkspaceIntakeCard';

// Reuses the exact same queries ClientDetailSheet.tsx already runs for
// this data (get_client_checkins_for_therapist /
// get_client_risk_flags_for_therapist RPCs) rather than writing new ones, so a therapist writing a note in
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
  const [recentCount, setRecentCount] = useState(0);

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
      const rows = (checkInsRes.data as CheckInRow[]) || [];
      const fortnightAgo = Date.now() - 14 * 86400000;
      setCheckIns(rows);
      setRecentCount(rows.filter((ci) => new Date(ci.created_at).getTime() >= fortnightAgo).length);
      setRiskFlags(((flagsRes.data as RiskFlagRow[]) || []).slice(0, 10));
      setLoading(false);
    };

    fetchAll();
    return () => { cancelled = true; };
  }, [user, clientUserId]);

  const openFlags = riskFlags.filter((f) => !f.resolved);
  const resolvedFlags = riskFlags.filter((f) => f.resolved).slice(0, 3);

  // What the therapist reads before writing: how often they checked in,
  // the feelings they chose and their own words. No mood or stress numbers.
  const lastCheckIn = checkIns[0] ?? null;
  const tagCounts = new Map<string, number>();
  for (const ci of checkIns.slice(0, 7)) for (const tag of ci.feeling_tags ?? []) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  const topFeelings = [...tagCounts.entries()].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([tag]) => tag.replace(/[_-]+/g, ' '));
  const latestReflection = checkIns.find((ci) => ci.reflection_text?.trim());
  const card = 'rounded-[20px] border border-card-border bg-card p-5 sm:p-6';
  const rowLabel = 'text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-foreground';
  return (
    <section aria-labelledby="clinical-context-title" className="space-y-3">
      <h2 id="clinical-context-title" className="px-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {t('workspace.clinicalContext.kicker', 'Since last session · read only')}
        <span className="sr-only"> {clientName ? `(${clientName})` : ''}</span>
      </h2>
      {loading ? (
        <Skeleton className="h-28 w-full rounded-[20px]" aria-label={t('workspace.clinicalContext.loading')} />
      ) : (
        <>
          {/* Open safety flags always come first and are never folded. */}
          {openFlags.length > 0 && (
            <div className="rounded-[20px] border border-destructive/30 bg-destructive/5 p-5">
              <h3 className="flex items-center gap-2 text-[14.5px] font-semibold text-destructive">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />{t('workspace.clinicalContext.safetyTitle', 'Safety flags')}
              </h3>
              <ul className="mt-3 space-y-2.5">
                {openFlags.map((f) => (
                  <li key={f.id} className="text-[14px] text-foreground">
                    {f.reason}
                    <span className="block text-[12px] text-muted-foreground">{t('workspace.clinicalContext.openFlag')} · {formatDistanceToNow(new Date(f.created_at), { addSuffix: true })}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={card}>
            <p className={rowLabel}>{t('workspace.clinicalContext.checkInsTitle', 'Check-ins')}</p>
            <p className="mt-1.5 text-[15px] text-foreground">
              {lastCheckIn
                ? t('workspace.clinicalContext.checkInSummary', '{{count}} in the last 14 days · last {{ago}}', { count: recentCount, ago: formatDistanceToNow(new Date(lastCheckIn.created_at), { addSuffix: true }) })
                : t('workspace.clinicalContext.noCheckIns')}
            </p>
            {topFeelings.length > 0 && (
              <>
                <p className={`${rowLabel} mt-5`}>{t('workspace.clinicalContext.feelingsTitle', 'Feelings they chose')}</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {topFeelings.map((f) => <li key={f} className="rounded-full bg-sage-pale px-3 py-1 text-[13px] font-medium capitalize text-forest">{f}</li>)}
                </ul>
              </>
            )}
            {latestReflection?.reflection_text && (
              <>
                <p className={`${rowLabel} mt-5`}>{t('workspace.clinicalContext.theyWrote', 'They wrote, {{date}}', { date: format(new Date(latestReflection.created_at), 'd MMM') })}</p>
                <p className="mt-2 rounded-xl bg-muted/50 px-4 py-3 text-[14.5px] leading-relaxed text-foreground">{latestReflection.reflection_text}</p>
              </>
            )}
            {openFlags.length === 0 && (
              <p className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-[13.5px] text-muted-foreground">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sage" />{t('workspace.clinicalContext.noOpenFlags', 'No open safety flags')}
              </p>
            )}
          </div>

          {resolvedFlags.length > 0 && (
            <details className="group rounded-[20px] border border-card-border bg-card">
              <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 px-5 text-[14.5px] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                {t('workspace.clinicalContext.pastFlags', 'Past safety flags')}
                <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <ul className="space-y-3 px-5 pb-5">
                {resolvedFlags.map((f) => (
                  <li key={f.id} className="flex items-start gap-2.5 text-[13.5px] text-muted-foreground">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{f.reason}<span className="block text-[11.5px]">{t('workspace.clinicalContext.resolvedFlag')} · {formatDistanceToNow(new Date(f.created_at), { addSuffix: true })}</span></span>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <WorkspaceIntakeCard clientUserId={clientUserId} clientName={clientName} />
        </>
      )}
    </section>
  );
}
