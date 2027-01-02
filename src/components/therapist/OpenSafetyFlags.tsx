import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';

interface Flag { id: string; reason: string; resolved: boolean; created_at: string }

/** A client's open safety flags. Nothing at all when there are none; says so when they could not be read. */
export function OpenSafetyFlags({ clientUserId, whenNone = null }: { clientUserId: string; /** Shown only once they have been read and there are none. */ whenNone?: ReactNode }) {
  const { user } = useAuth();
  const { t } = useTranslation('communication');
  const [flags, setFlags] = useState<Flag[] | null>(null);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();
  const therapistId = user?.id;

  useEffect(() => {
    if (!therapistId) return;
    let live = true;
    void supabase.rpc('get_client_risk_flags_for_therapist', { p_therapist_id: therapistId, p_client_id: clientUserId })
      .then(({ data, error }) => {
        if (!live) return;
        setFailed(!!error);
        setFlags(error ? null : ((data as Flag[] | null) ?? []).filter((f) => !f.resolved));
      });
    return () => { live = false; };
  }, [therapistId, clientUserId, attempt, setFailed]);

  if (failed) {
    return <LoadFailed onRetry={retry} className="border-destructive/30" message={t('sessionRoom.briefMissing', 'Some of this could not load, which may include safety flags. Do not read it as all clear.')} />;
  }
  if (!flags) return null;
  if (flags.length === 0) return <>{whenNone}</>;
  return (
    <section aria-labelledby="open-safety-flags" className="rounded-[20px] border border-destructive/30 bg-destructive/5 p-5">
      <h2 id="open-safety-flags" className="flex items-center gap-2 font-sans text-[15px] font-semibold text-destructive">
        <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" /> {t('sessionRoom.openFlags', 'Open safety flags')}
      </h2>
      <ul className="mt-2.5 space-y-2 text-[15px] text-foreground">
        {flags.map((f) => (
          <li key={f.id}>{f.reason}<span className="block text-[13px] text-muted-foreground">{formatDistanceToNow(new Date(f.created_at), { addSuffix: true })}</span></li>
        ))}
      </ul>
    </section>
  );
}
