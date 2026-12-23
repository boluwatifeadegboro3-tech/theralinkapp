import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { dateLanguage } from '@/lib/dateFormat';

/**
 * Shown when a therapist has edited a verified credential field
 * (licence number, licensing body, government ID, years licensed) after
 * approval. The trigger `trigger_credential_reverification` flips
 * `therapist_credentials.status` back to `pending` and stamps
 * `reverification_requested_at` — that combination is what we surface.
 *
 * The therapist's profile stays live during review.
 */
export function CredentialReverificationBanner() {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const [show, setShow] = useState(false);
  const [requestedAt, setRequestedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (supabase as any)
      .from('therapist_credentials')
      .select('status, reverification_requested_at')
      .eq('therapist_user_id', user.id)
      .maybeSingle()
      .then(({ data }: { data: any }) => {
        if (cancelled || !data) return;
        if (data.status === 'pending' && data.reverification_requested_at) {
          setShow(true);
          setRequestedAt(data.reverification_requested_at);
        }
      });
    return () => { cancelled = true; };
  }, [user]);

  if (!show) return null;

  return (
    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 flex items-start gap-3">
      <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
      <div className="text-sm">
        <p className="font-medium text-foreground">{t('credentialReverificationBanner.title')}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {t('credentialReverificationBanner.body', {
            dateSuffix: requestedAt
              ? t('credentialReverificationBanner.onDate', { date: new Date(requestedAt).toLocaleDateString(dateLanguage()) })
              : '',
          })}
        </p>
      </div>
    </div>
  );
}
