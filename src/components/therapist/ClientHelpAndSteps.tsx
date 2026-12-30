import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { format } from '@/lib/dateFormat';
import { getItemLabel, normaliseLifeExperiences } from '@/lib/lifeExperiences';
import { useSay } from '@/i18n/plain';

interface Step { id: string; action_title: string; completed_at: string; found_helpful: boolean | null }
interface ClientProfile { life_experiences?: unknown; custom_focus_areas?: string[] | null }

function Fold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group">
      <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-3 px-5 text-[16px] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="px-5 pb-5">{children}</div>
    </details>
  );
}

/** What the client wants help with now, and the steps they finished and whether each helped. Folded; a part with nothing in it is left out. */
export function ClientHelpAndSteps({ clientId }: { clientId: string }) {
  const say = useSay();
  const { t } = useTranslation(['therapist', 'lifeExperiences']);
  const { user } = useAuth();
  const therapistId = user?.id;
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    if (!therapistId) return;
    let live = true;
    void Promise.all([
      supabase.rpc('get_client_profile_for_therapist', { p_therapist_id: therapistId, p_client_id: clientId }),
      supabase.rpc('get_client_action_completions_for_therapist' as never, { p_client_id: clientId, p_limit: 10 } as never),
    ]).then(([who, done]) => {
      if (!live) return;
      setFailed(!!who.error || !!done.error);
      setProfile((who.data as ClientProfile[] | null)?.[0] ?? null);
      setSteps((done.data as Step[] | null) ?? []);
    });
    return () => { live = false; };
  }, [therapistId, clientId, attempt, setFailed]);

  if (failed) return <LoadFailed onRetry={retry} />;
  const areas = [
    ...normaliseLifeExperiences(profile?.life_experiences).flatMap((g) => g.items.map((id) => getItemLabel(t, g.group, id))),
    ...(profile?.custom_focus_areas ?? []),
  ];
  if (areas.length === 0 && steps.length === 0) return null;
  return (
    <div className="divide-y divide-border rounded-[20px] border border-card-border bg-card">
      {areas.length > 0 && (
        <Fold title={say('What they want help with')}>
          <ul className="space-y-2 text-[15px] text-foreground">{areas.map((a) => <li key={a}>{a}</li>)}</ul>
        </Fold>
      )}
      {steps.length > 0 && (
        <Fold title={say('Steps they finished')}>
          <ul className="space-y-3">
            {steps.map((s) => (
              <li key={s.id} className="flex items-baseline justify-between gap-3 text-[15px]">
                <span className="min-w-0 text-foreground">{s.action_title}<span className="block text-[13px] text-muted-foreground">{format(new Date(s.completed_at), 'd MMM')}</span></span>
                {s.found_helpful !== null && <span className="shrink-0 text-muted-foreground">{s.found_helpful ? t('clientDetail.helped') : t('clientDetail.didntHelp')}</span>}
              </li>
            ))}
          </ul>
        </Fold>
      )}
    </div>
  );
}
