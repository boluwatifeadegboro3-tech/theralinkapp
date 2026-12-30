import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, ChevronDown, ShieldCheck } from 'lucide-react';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { WorkspaceIntakeCard } from './WorkspaceIntakeCard';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';

// Safety flags and the intake form for the Notes tab. Pure read: no write
// path lives here. Check-in numbers are deliberately not shown.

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
  const [riskFlags, setRiskFlags] = useState<RiskFlagRow[]>([]);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    if (!user || !clientUserId) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- must show the loading state immediately on client switch, before the async fetch below starts
    setLoading(true);

    const fetchAll = async () => {
      const flagsRes = await supabase.rpc('get_client_risk_flags_for_therapist', {
        p_therapist_id: user.id,
        p_client_id: clientUserId,
      });
      if (cancelled) return;
      setFailed(!!flagsRes.error);
      setRiskFlags(((flagsRes.data as RiskFlagRow[]) || []).slice(0, 10));
      setLoading(false);
    };

    fetchAll();
    return () => { cancelled = true; };
  }, [user, clientUserId, attempt, setFailed]);

  const openFlags = riskFlags.filter((f) => !f.resolved);
  const resolvedFlags = riskFlags.filter((f) => f.resolved).slice(0, 3);

  return (
    <section aria-labelledby="clinical-context-title" className="space-y-3">
      <h2 id="clinical-context-title" className="sr-only">
        {t('workspace.clinicalContext.aboutTitle', 'About {{name}}', { name: clientName || '' })}
      </h2>
      {loading ? (
        <Skeleton className="h-14 w-full rounded-[20px]" aria-label={t('workspace.clinicalContext.loading')} />
      ) : (
        <>
          {failed && <LoadFailed onRetry={retry} className="border-destructive/30" message={t('communication:sessionRoom.briefMissing', 'Some of this could not load, which may include safety flags. Do not read it as all clear.')} />}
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
