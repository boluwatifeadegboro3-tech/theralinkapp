import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import lake from '@/assets/auth-forest-lake.webp';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { InvitationProblem, INVITATION_SECOND } from '@/components/connection/InvitationProblem';
import { useSmartBack } from '@/hooks/useSmartBack';
import { useToast } from '@/hooks/use-toast';
import { useSay, inEnglish, type Say } from '@/i18n/plain';

/**
 * `/join-therapist?invite=<token>` — the therapist side of a client-initiated
 * invitation (the `client_therapist_invites` table). This is the link emailed
 * by `send-client-therapist-invite`.
 */

/**
 * Turns the server's answer into a message that says what actually went wrong
 * and what to do next. "No longer active" is kept only for invitations that
 * really were cancelled or declined.
 */
export function inviteAcceptError(
  code: string | undefined,
  requestFailed: boolean,
  invitedEmail?: string | null,
  signedInEmail?: string | null,
  say: Say = inEnglish,
): { key?: string; text: string; wrongAccount: boolean } {
  const invited = invitedEmail || say('the address this invitation was sent to');
  const current = signedInEmail ? ` (${signedInEmail})` : '';
  switch (code) {
    case 'awaiting_approval':
    case 'not_a_verified_therapist':
      return { key: 'joinTherapistInvitePage.errorNotVerifiedTherapist', text: '', wrongAccount: false };
    case 'not_found':
      return { key: 'joinTherapistInvitePage.errorNotFound', text: '', wrongAccount: false };
    case 'own_invite':
      return { text: say("You are signed in as the client who sent this invitation{{current}}. It has to be accepted from the therapist's own account, using {{invited}}.", { current, invited }), wrongAccount: true };
    case 'invited_email_required':
      return { text: say('This invitation was sent to {{invited}}, but you are signed in with a different address{{current}}. Sign in or create your account with {{invited}}, and confirm that email, to connect.', { invited, current }), wrongAccount: true };
    case 'agreement_required':
      return { text: say('Your client needs to sign a sharing agreement and send a new invitation before you can connect.'), wrongAccount: false };
    case 'accepted':
      return { text: say('This invitation has already been accepted from another account.'), wrongAccount: false };
    case 'client_limit_reached':
      return { text: say('Your client list is full, so this client cannot be connected yet. The invitation stays open, and we have added a notice to your notifications. Open it again as soon as there is room on your list.'), wrongAccount: false };
    case 'cancelled':
    case 'declined':
    case 'expired':
      return { key: 'joinTherapistInvitePage.errorGeneric', text: '', wrongAccount: false };
    default:
      return { text: requestFailed || !code ? say('We could not connect you just now. Your invitation is still open, so please try again in a moment.') : say('We could not connect you. Please ask your client to send the invitation again.'), wrongAccount: false };
  }
}

/** What accepting means for a therapist. The safety alert is always said. */
const WHAT_YOU_GET = [
  ['You see what they choose to share', 'And an alert if they may be in danger'],
  ['Send a practice', 'They try it before you next meet'],
  ['Leave any time', 'Either of you can disconnect'],
];

interface InviteInfo {
  found: boolean;
  status?: string;
  therapist_email?: string;
  therapist_name?: string | null;
  note?: string | null;
  client_name?: string | null;
}

export default function JoinTherapistInvite() {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const [params] = useSearchParams();
  const token = params.get('invite') || params.get('token') || '';
  const { user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/');
  const { toast } = useToast();

  const [info, setInfo] = useState<InviteInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Set when the signed-in account is not the one the invitation was sent to.
  const [wrongAccount, setWrongAccount] = useState(false);
  const [done, setDone] = useState(false);

  // A request that failed is never called a missing invitation.
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- bails out of the fetch lifecycle when there's no token; loading tracks that lifecycle, not a value derivable from props during render
      setLoading(false);
      return;
    }
    (async () => {
      const { data, error: readError } = await supabase.rpc('lookup_client_therapist_invite' as any, { _token: token });
      setFailed(!!readError);
      setInfo((data ?? { found: false }) as InviteInfo);
      setLoading(false);
    })();
  }, [token, attempt]);

  // Sign out and come back to this invitation, ready to use the invited address.
  const switchAccount = async () => {
    const back = encodeURIComponent(`/join-therapist?invite=${token}`);
    const email = info?.therapist_email ? `&email=${encodeURIComponent(info.therapist_email)}` : '';
    await signOut();
    window.location.assign(`/auth?mode=signup&role=therapist${email}&redirect=${back}`);
  };

  const accept = async () => {
    setAccepting(true);
    setError(null);
    setWrongAccount(false);
    const { data, error: rpcError } = await supabase.rpc('accept_client_therapist_invite' as any, {
      _token: token,
    });
    const res = (data ?? {}) as { ok?: boolean; error?: string };
    setAccepting(false);

    if (rpcError || !res.ok) {
      const message = inviteAcceptError(res.error, !!rpcError, info?.therapist_email, user?.email, say);
      setWrongAccount(message.wrongAccount);
      setError(message.key ? t(message.key) : message.text);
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

  const wide = 'h-12 w-full rounded-full text-[16px]';
  if (failed) {
    return (
      <InvitationProblem
        title={say("We couldn't check this invitation")}
        body={say("Your invitation hasn't been changed. Check your connection and try again.")}
        action={<Button className={wide} onClick={() => { setLoading(true); setAttempt((n) => n + 1); }}>{say('Try again')}</Button>}
        onBack={() => goBack()}
      />
    );
  }
  if (!info?.found) {
    return (
      <InvitationProblem
        title={say("We can't find this invitation")}
        body={say('Open the link again from the email, or ask for a new one.')}
        action={<Button className={wide} onClick={() => navigate(user ? '/dashboard' : '/')}>{t('invitationPage.goToHome')}</Button>}
        onBack={() => goBack()}
      />
    );
  }

  const back = encodeURIComponent(`/join-therapist?invite=${token}`);
  const title = say('{{name}} would like you here', { name: info.client_name || t('joinTherapistInvitePage.defaultClientName') });
  const about = <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">{t('joinTherapistInvitePage.foundDescription')}</p>;

  if (info.status === 'accepted' && user && !done) {
    return (
      <InvitationProblem
        title={t('joinTherapistInvitePage.alreadyAccepted')}
        body={say('If you accepted it, this person is in your client list.')}
        action={<Button className={wide} onClick={() => navigate('/therapist?view=clients')}>{t('invitationPage.backToClients')}</Button>}
        onBack={() => goBack()}
      />
    );
  }

  return (
    <main className="min-h-screen bg-background pb-12 lg:flex">
      <div className="relative h-[230px] overflow-hidden lg:h-screen lg:w-1/2 lg:shrink-0">
        <img src={lake} alt="" width={900} height={1575} className="h-full w-full object-cover" />
        <button
          type="button"
          onClick={() => goBack()}
          aria-label={t('invitationPage.back', 'Back')}
          className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-background/85 text-foreground backdrop-blur focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="mx-auto w-full max-w-md px-6 pt-6 lg:self-center">
        <h1 className="break-words font-display text-[32px] leading-tight text-foreground">{title}</h1>
        {info.note && <blockquote className="mt-3 break-words border-s-[3px] border-forest/25 ps-3.5 text-[16px] leading-relaxed text-foreground">{info.note}</blockquote>}
        {done ? (
          <p role="status" className="mt-4 text-[16px] text-foreground">{t('joinTherapistInvitePage.connected')}</p>
        ) : !user ? (
          <>
            {about}
            <Button className={`mt-7 ${wide}`} onClick={() => navigate(`/auth?mode=signin&redirect=${back}`)}>{t('joinTherapistInvitePage.signInToAccept')}</Button>
            <button type="button" className={INVITATION_SECOND} onClick={() => navigate(`/auth?mode=signup&role=therapist&redirect=${back}`)}>{t('joinTherapistInvitePage.newToTheralink')}</button>
          </>
        ) : (
          <>
            <ul className="mt-5 divide-y divide-border rounded-[20px] border border-border bg-card px-4">
              {WHAT_YOU_GET.map(([label, text]) => (
                <li key={label} className="py-3.5">
                  <p className="text-[16px] font-semibold text-foreground">{say(label)}</p>
                  <p className="text-[15px] leading-relaxed text-muted-foreground">{say(text)}</p>
                </li>
              ))}
            </ul>
            {error && <p role="alert" className="mt-5 rounded-xl bg-muted/60 p-3.5 text-[15px] leading-relaxed text-foreground">{error}</p>}
            {wrongAccount
              ? <Button className={`mt-6 ${wide}`} onClick={() => void switchAccount()}>{say('Use a different account')}</Button>
              : <Button className={`mt-6 ${wide}`} onClick={() => void accept()} disabled={accepting}>{accepting ? <BrandLoader /> : t('joinTherapistInvitePage.acceptAndConnect')}</Button>}
            {error === t('joinTherapistInvitePage.errorNotVerifiedTherapist') && (
              <Button variant="outline" className={`mt-3 ${wide}`} onClick={() => navigate('/therapist/onboarding')}>{t('joinTherapistInvitePage.applyAsTherapist')}</Button>
            )}
            <button type="button" className={INVITATION_SECOND} onClick={() => navigate('/')}>{t('joinTherapistInvitePage.notNow')}</button>
          </>
        )}
      </div>
    </main>
  );
}
