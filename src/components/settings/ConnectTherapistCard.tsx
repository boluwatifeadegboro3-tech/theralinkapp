import { useEffect, useState } from 'react';
import { Link2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { InviteCodeRedeemer } from '@/components/invite/InviteCodeRedeemer';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useNavigate } from 'react-router-dom';

/**
 * Settings entry point for connecting to a therapist after onboarding.
 * If a connection already exists we show who it is with instead of the field.
 */
export function ConnectTherapistCard() {
  const { t } = useTranslation('settings');
  const { user } = useAuth();
  const navigate = useNavigate();
  const { hasTherapist, loading } = useLinkedTherapist();
  const [therapistName, setTherapistName] = useState<string | null>(null);
  const [justConnected, setJustConnected] = useState(false);

  useEffect(() => {
    if (!user || !hasTherapist) return;
    let cancelled = false;
    (async () => {
      // A client can have more than one active therapist connection (see
      // MyTherapist.tsx) - order + limit so this never hits a
      // "multiple rows" PostgREST error that .maybeSingle() would
      // otherwise swallow, silently leaving the therapist's name unshown.
      const { data: link } = await supabase
        .from('therapist_clients')
        .select('therapist_user_id')
        .eq('client_user_id', user.id)
        .eq('status', 'active')
        .order('connected_at', { ascending: true })
        .limit(1)
        .maybeSingle();
      const therapistId = (link as any)?.therapist_user_id;
      if (cancelled || !therapistId) return;
      const { data } = await supabase.rpc('get_connected_therapist_display' as any, {
        p_therapist_user_id: therapistId,
      });
      if (cancelled) return;
      const row = Array.isArray(data) ? data[0] : data;
      setTherapistName((row as any)?.display_name ?? null);
    })();
    return () => {
      cancelled = true;
    };
  }, [user, hasTherapist]);

  if (loading) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Link2 className="h-5 w-5 text-primary" />
          {t('connectTherapistCard.title')}
        </CardTitle>
        <CardDescription>
          {hasTherapist || justConnected
            ? t('connectTherapistCard.descriptionConnected')
            : t('connectTherapistCard.descriptionNotConnected')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {hasTherapist || justConnected ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-foreground">
              {t('connectTherapistCard.connectedWithPrefix')}{' '}
              <span className="font-medium">{therapistName || t('connectTherapistCard.defaultTherapistName')}</span>
            </p>
            <Button variant="outline" size="sm" onClick={() => navigate('/my-therapist')}>
              {t('connectTherapistCard.view')}
            </Button>
          </div>
        ) : (
          <>
            <InviteCodeRedeemer onConnected={() => setJustConnected(true)} />
            <Button variant="ghost" size="sm" className="px-0" onClick={() => navigate('/therapists')}>
              {t('connectTherapistCard.findTherapist')}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
