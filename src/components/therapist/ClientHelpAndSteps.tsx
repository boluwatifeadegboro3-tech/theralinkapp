import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BrandLoader } from '@/components/BrandLoader';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { format } from '@/lib/dateFormat';
import { getItemLabel, normaliseLifeExperiences } from '@/lib/lifeExperiences';
import { useSay } from '@/i18n/plain';
import { RowGroup, rowNote, rowTitle } from './PartTabs';

interface Step { id: string; action_title: string; completed_at: string; found_helpful: boolean | null }
interface ClientProfile { life_experiences?: unknown; custom_focus_areas?: string[] | null }

/** About the client: what they want help with now, and the steps they finished and whether each helped. */
export function ClientHelpAndSteps({ clientId }: { clientId: string }) {
  const say = useSay();
  const { t } = useTranslation(['therapist', 'lifeExperiences']);
  const { user } = useAuth();
  const therapistId = user?.id;
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [steps, setSteps] = useState<Step[] | null>(null);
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
  if (!steps) return <div className="flex justify-center py-5"><BrandLoader /></div>;
  const areas = [
    ...normaliseLifeExperiences(profile?.life_experiences).flatMap((g) => g.items.map((id) => getItemLabel(t, g.group, id))),
    ...(profile?.custom_focus_areas ?? []),
  ];
  if (areas.length === 0 && steps.length === 0) return <p className="rounded-[22px] border border-card-border bg-card px-5 py-5 text-[16px] text-muted-foreground">{say('Nothing here yet.')}</p>;
  return (
    <div className="space-y-6">
      {areas.length > 0 && (
        <RowGroup title={say('What they want help with')}>
          {areas.map((a) => <li key={a} className="px-5 py-4 sm:px-6"><span className={rowTitle}>{a}</span></li>)}
        </RowGroup>
      )}
      {steps.length > 0 && (
        <RowGroup title={say('Steps they finished')}>
          {steps.map((s) => (
            <li key={s.id} className="px-5 py-4 sm:px-6">
              <span className={rowTitle}>{s.action_title}</span>
              <span className={rowNote}>{format(new Date(s.completed_at), 'd MMM')}{s.found_helpful !== null && `. ${s.found_helpful ? t('clientDetail.helped') : t('clientDetail.didntHelp')}`}</span>
            </li>
          ))}
        </RowGroup>
      )}
    </div>
  );
}
