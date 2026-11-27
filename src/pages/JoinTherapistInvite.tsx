import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { HeartHandshake } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

/**
 * `/join-therapist?invite=<token>` — the therapist side of a client-initiated
 * invitation (the `client_therapist_invites` table). This is the link emailed
 * by `send-client-therapist-invite`.
 */

interface InviteInfo {
  found: boolean;
  status?: string;
  therapist_email?: string;
  therapist_name?: string | null;
  note?: string | null;
  client_name?: string | null;
}

export default function JoinTherapistInvite() {
  const { t } = useTranslation('therapist');
  const [params] = useSearchParams();
  const token = params.get('invite') || params.get('token') || '';
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [info, setInfo] = useState<InviteInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- bails out of the fetch lifecycle when there's no token; loading tracks that lifecycle, not a value derivable from props during render
      setLoading(false);
      return;
    }
    (async () => {
      const { data } = await supabase.rpc('lookup_client_therapist_invite' as any, { _token: token });
      setInfo((data ?? { found: false }) as InviteInfo);
      setLoading(false);
    })();
  }, [token]);

  const accept = async () => {
    setAccepting(true);
    setError(null);
    const { data, error: rpcError } = await supabase.rpc('accept_client_therapist_invite' as any, {
      _token: token,
    });
    const res = (data ?? {}) as { ok?: boolean; error?: string };
    setAccepting(false);

    if (rpcError || !res.ok) {
      if (res.error === 'awaiting_approval' || res.error === 'not_a_verified_therapist') {
        setError(t('joinTherapistInvitePage.errorNotVerifiedTherapist'));
      } else if (res.error === 'not_found') {
        setError(t('joinTherapistInvitePage.errorNotFound'));
      } else if (res.error === 'invited_email_required') {
        setError('Sign in with the confirmed email address this invitation was sent to.');
      } else if (res.error === 'agreement_required') {
        setError('Your client needs to sign a sharing agreement and send a new invitation before you can connect.');
      } else {
        setError(t('joinTherapistInvitePage.errorGeneric'));
      }
      return;
    }
    setDone(true);
    toast({ title: t('joinTherapistInvitePage.connectedToastTitle'), description: t('joinTherapistInvitePage.connectedToastDescription') });
    const clientId = (res as { client_user_id?: string }).client_user_id;
    setTimeout(() => navigate(clientId ? `/therapist?tab=clients&client=${clientId}` : '/therapist?tab=clients'), 1200);
  };

  if (loading || authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <BrandLoader />
      </div>
    );
  }

  const clientName = info?.client_name || t('joinTherapistInvitePage.defaultClientName');

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg items-center px-4 py-10">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HeartHandshake className="h-5 w-5 text-primary" />
            {info?.found ? t('joinTherapistInvitePage.invitedYouToConnect', { name: clientName }) : t('joinTherapistInvitePage.invitationNotFound')}
          </CardTitle>
          <CardDescription>
            {info?.found
              ? t('joinTherapistInvitePage.foundDescription')
              : t('joinTherapistInvitePage.notFoundDescription')}
          </CardDescription>
        </CardHeader>

        {info?.found && (
          <CardContent className="space-y-4">
            {info.note && (
              <p className="border-l-2 border-card-border pl-3 text-sm italic text-muted-foreground">
                “{info.note}”
              </p>
            )}

            {done ? (
              <p className="text-sm text-foreground">{t('joinTherapistInvitePage.connected')}</p>
            ) : !user ? (
              <div className="space-y-2">
                <Button
                  className="w-full"
                  onClick={() =>
                    navigate(
                      `/auth?mode=signin&redirect=${encodeURIComponent(`/join-therapist?invite=${token}`)}`,
                    )
                  }
                >
                  {t('joinTherapistInvitePage.signInToAccept')}
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() =>
                    navigate(
                      `/auth?mode=signup&role=therapist&redirect=${encodeURIComponent(`/join-therapist?invite=${token}`)}`,
                    )
                  }
                >
                  {t('joinTherapistInvitePage.newToTheralink')}
                </Button>
              </div>
            ) : info.status === 'accepted' ? (
              <p className="text-sm text-muted-foreground">{t('joinTherapistInvitePage.alreadyAccepted')}</p>
            ) : (
              <div className="space-y-2">
                {error && <p className="text-xs text-muted-foreground">{error}</p>}
                <Button className="w-full" onClick={accept} disabled={accepting}>
                  {accepting ? <BrandLoader /> : t('joinTherapistInvitePage.acceptAndConnect')}
                </Button>
                {error === t('joinTherapistInvitePage.errorNotVerifiedTherapist') && (
                  <Button variant="outline" className="w-full" onClick={() => navigate('/therapist/onboarding')}>
                    {t('joinTherapistInvitePage.applyAsTherapist')}
                  </Button>
                )}
                <Button variant="ghost" className="w-full" onClick={() => navigate('/')}>
                  {t('joinTherapistInvitePage.notNow')}
                </Button>
              </div>
            )}
          </CardContent>
        )}
      </Card>
    </div>
  );
}
