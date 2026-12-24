import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation, Trans } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CheckCircle2, AlertTriangle, Clock, XCircle, Ban, Mail, MessageCircle, ListChecks, LifeBuoy, Lock, Link2 } from 'lucide-react';
import heroPhoto from '@/assets/therapist-workspace-hero.webp';
import { useSmartBack } from '@/hooks/useSmartBack';
import { BrandLoader } from '@/components/BrandLoader';
import { SupportLink } from '@/components/shared/SupportLink';
import { SharingChoiceForm } from '@/components/connection/SharingChoiceForm';
import { getSharingChoice } from '@/lib/sharingChoice';
import { WhatYourTherapistSees, saveShareHistoryChoice } from '@/components/connection/WhatYourTherapistSees';
import { usePageMeta } from '@/hooks/usePageMeta';
import { storePendingInvite, clearPendingInvite } from '@/lib/invitation';
import { markRouteGone } from '@/lib/navStack';
import { useSay } from '@/i18n/plain';


type VerifyRow = {
  invitation_id: string;
  therapist_user_id: string;
  therapist_display_name: string;
  therapist_photo_url: string | null;
  therapist_modality: string | null;
  invited_email: string;
  message: string | null;
  status: 'pending' | 'accepted' | 'declined' | 'expired' | 'cancelled';
  expires_at: string;
};

type UI =
  | { kind: 'loading' }
  | { kind: 'not-found' }
  | { kind: 'verification-error' }
  | { kind: 'expired'; invite: VerifyRow }
  | { kind: 'already-accepted'; invite: VerifyRow }
  | { kind: 'already-declined'; invite: VerifyRow }
  | { kind: 'cancelled'; invite: VerifyRow; hasAccount: boolean }
  | { kind: 'login-required'; invite: VerifyRow; hasAccount?: boolean }
  | { kind: 'email-mismatch'; invite: VerifyRow }
  | { kind: 'sender-view'; invite: VerifyRow }
  | { kind: 'ready'; invite: VerifyRow }
  | { kind: 'busy'; invite: VerifyRow }
  | { kind: 'accepted'; invite: VerifyRow }
  | { kind: 'declined'; invite: VerifyRow };


function firstRow<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

/**
 * `/invite/:token`. new client invitation flow (Phase 2 rebuild).
 *
 * Uses the new RPCs (`verify_client_invitation`, `accept_client_invitation`,
 * `decline_client_invitation`). The token is only ever CONSUMED by an explicit
 * user click. never on page mount, never on signup redirect. That fixes the
 * "invalid invite" bug where the previous flow marked the token used on load.
 */
export default function Invitation() {
  const say = useSay();
  const { t } = useTranslation('therapist');
  usePageMeta({ title: t('invitationPage.pageTitle'), description: t('invitationPage.pageDescription') });
  const { token = '' } = useParams<{ token: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const { toast } = useToast();
  const [ui, setUi] = useState<UI>({ kind: 'loading' });
  const [shareHistory, setShareHistory] = useState(false);
  const [verificationAttempt, setVerificationAttempt] = useState(0);

  // Stash the token in BOTH local + session storage so it survives OAuth
  // redirects, PWA cold starts, and switching auth methods mid-flow.
  useEffect(() => {
    if (token) storePendingInvite(token);
  }, [token]);


  function buildLegacyInvite(row: { therapist_user_id: string; expires_at: string }): Partial<VerifyRow> {
    return {
      invitation_id: 'legacy',
      therapist_user_id: row.therapist_user_id,
      therapist_display_name: t('invitationPage.yourTherapistLower'),
      therapist_photo_url: null,
      therapist_modality: null,
      invited_email: user?.email || '',
      message: null,
      status: 'pending',
      expires_at: row.expires_at,
    };
  }

  useEffect(() => {
    if (authLoading || !token) return;
    let cancelled = false;
    const show = (state: UI) => { if (!cancelled) setUi(state); };
    show({ kind: 'loading' });
    (async () => {
      const { data, error } = await supabase.rpc('verify_client_invitation', { _token: token });
      if (error) { show({ kind: 'verification-error' }); return; }
      if (!data || (Array.isArray(data) && data.length === 0)) {
        // Fall back to the legacy therapist_invite_tokens flow (used by
        // send-external-client-invite / invite-or-attach-client / respond-
        // session-request). Legacy links also require explicit acceptance.
        const { data: legacy, error: legacyError } = await supabase.rpc('lookup_invite_token', { p_token: token });
        if (legacyError) { show({ kind: 'verification-error' }); return; }
        const legacyRow = Array.isArray(legacy) && legacy.length > 0 ? legacy[0] : null;
        if (!legacyRow) { show({ kind: 'not-found' }); return; }

        // Already used by the current user → straight into the relationship.
        if (legacyRow.used_by && user && legacyRow.used_by === user.id) {
          if (!cancelled) navigate('/my-therapist', { replace: true });
          return;
        }
        if (legacyRow.used_by) { show({ kind: 'not-found' }); return; }
        if (new Date(legacyRow.expires_at) < new Date()) {
          show({ kind: 'expired', invite: buildLegacyInvite(legacyRow) as VerifyRow });
          return;
        }
        if (!user) { show({ kind: 'login-required', invite: buildLegacyInvite(legacyRow) as VerifyRow }); return; }
        const invite = buildLegacyInvite(legacyRow) as VerifyRow;
        if (legacyRow.therapist_user_id === user.id) {
          clearPendingInvite();
          show({ kind: 'sender-view', invite });
          return;
        }
        show({ kind: 'ready', invite });
        return;
      }
      const invite = firstRow(data) as VerifyRow;

      if (invite.status === 'accepted') { show({ kind: 'already-accepted', invite }); return; }
      if (invite.status === 'declined') { show({ kind: 'already-declined', invite }); return; }
      if (invite.status === 'cancelled') {
        let hasAccount = !!user;
        if (!user && invite.invited_email) {
          const { data: exists } = await supabase.rpc('account_exists_for_email', { _email: invite.invited_email });
          hasAccount = exists === true;
        }
        show({ kind: 'cancelled', invite, hasAccount });
        return;
      }
      if (invite.status === 'expired') { show({ kind: 'expired', invite }); return; }

      if (!user) {
        // One clear next step for everyone: people who already have an
        // account are asked to sign in, everyone else to create one.
        let hasAccount: boolean | undefined;
        if (invite.invited_email) {
          const { data: exists, error: existsError } = await supabase.rpc('account_exists_for_email', { _email: invite.invited_email });
          if (!existsError) hasAccount = exists === true;
        }
        show({ kind: 'login-required', invite, hasAccount });
        return;
      }

      // The therapist who sent this invite opened their own link — show them
      // the invitation they sent, not a mismatch warning.
      if (user.id === invite.therapist_user_id) {
        clearPendingInvite();
        show({ kind: 'sender-view', invite }); return;
      }

      if (user.email?.toLowerCase() !== invite.invited_email.toLowerCase()) {
        show({ kind: 'email-mismatch', invite }); return;
      }
      show({ kind: 'ready', invite });
    })().catch(() => show({ kind: 'verification-error' }));
    return () => { cancelled = true; };
  }, [token, user?.id, user?.email, authLoading, navigate, verificationAttempt]);

  const handleAccept = async () => {
    if (ui.kind !== 'ready') return;
    const invite = ui.invite;
    setUi({ kind: 'busy', invite });
    if (user) await saveShareHistoryChoice(user.id, shareHistory);
    const legacy = invite.invitation_id === 'legacy';
    const { data, error } = legacy
      ? await supabase.rpc('accept_invite_token', { p_token: token })
      : await supabase.rpc('accept_client_invitation', { _token: token });
    // A legacy code answers with no therapist when that therapist's plan is full.
    const result: { ok?: boolean; error?: string } = legacy ? (error ? { ok: false } : data ? { ok: true } : { ok: false, error: 'client_limit_reached' }) : (data ?? {}) as { ok?: boolean; error?: string };
    if (error || !result.ok) {
      const descByCode: Record<string, string> = {
        expired: t('invitationPage.errorExpired'),
        email_mismatch: t('invitationPage.errorEmailMismatch'),
        inviter_not_therapist: t('invitationPage.errorNotTherapist'),
        inviter_not_verified_therapist: t('invitationPage.errorNotTherapist'),
        not_found: t('invitationPage.errorNotFound'),
        unauthenticated: t('invitationPage.errorUnauthenticated'),
        client_limit_reached: "This therapist's client list is full right now, so you can't connect yet. They have been told that someone tried; please try again once they have made room.",
      };
      const code = result.error || (error as any)?.message || '';
      toast({
        title: t('invitationPage.couldNotAcceptTitle'),
        description: descByCode[result.error ?? ''] || (code ? t('invitationPage.somethingWentWrongWithCode', { code }) : t('invitationPage.somethingWentWrong')),
        variant: 'destructive',
      });
      setUi({ kind: 'ready', invite });
      return;
    }

    clearPendingInvite();
    // This screen is finished: Back from the next screen skips it instead of bouncing here.
    markRouteGone(`/invite/${token}`);
    void import('@/lib/activationAnalytics')
      .then(({ fireActivation }) => fireActivation('therapist_invite_accepted', user?.id, { manual: true }))
      .catch(() => {/* non-critical: never surfaces to the person accepting */});
    setUi({ kind: 'accepted', invite });

  };

  const handleDecline = async () => {
    if (ui.kind !== 'ready') return;
    const invite = ui.invite;
    if (invite.invitation_id === 'legacy') {
      clearPendingInvite();
      setUi({ kind: 'declined', invite });
      return;
    }
    setUi({ kind: 'busy', invite });
    const { data, error } = await supabase.rpc('decline_client_invitation', { _token: token });
    const result = (data ?? {}) as { ok?: boolean; error?: string };
    if (error || !result.ok) {
      const code = result.error || (error as any)?.message || '';
      toast({
        title: t('invitationPage.couldNotDeclineTitle'),
        description: code ? t('invitationPage.tryAgainWithCode', { code }) : t('invitationPage.tryAgain'),
        variant: 'destructive',
      });
      setUi({ kind: 'ready', invite });
      return;
    }

    clearPendingInvite();
    setUi({ kind: 'declined', invite });
  };

  const usesHeader = ui.kind === 'login-required' || ui.kind === 'email-mismatch' || ui.kind === 'ready' || ui.kind === 'busy';
  return (
    <div className="min-h-screen bg-background pb-28 md:pb-10">
      <div className="relative h-44 overflow-hidden sm:h-52">
        <img src={heroPhoto} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-forest/30 to-forest/60" aria-hidden="true" />
        <button
          type="button"
          onClick={() => goBack()}
          aria-label={t('invitationPage.back', 'Back')}
          className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-background/85 text-foreground backdrop-blur focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="relative mx-auto max-w-md px-5">
        <div className={usesHeader ? '-mt-10 space-y-5' : 'mt-6 space-y-5 rounded-3xl border border-border bg-card p-6'}>
          {ui.kind === 'loading' && (
            <div className="text-center space-y-3">
              <BrandLoader size="lg" className="mx-auto" />
              <p className="text-muted-foreground text-sm">{t('invitationPage.verifying')}</p>
            </div>
          )}

          {ui.kind === 'verification-error' && (
            <ErrorState
              icon={<AlertTriangle className="h-10 w-10 text-destructive mx-auto" />}
              title={say("We couldn't check this invitation")}
              body={say("Your invitation hasn't been changed. Check your connection and try again.")}
              cta={<Button onClick={() => setVerificationAttempt(v => v + 1)} className="w-full">{say('Try again')}</Button>}
            />
          )}
          {ui.kind === 'not-found' && (
            <ErrorState
              icon={<AlertTriangle className="h-10 w-10 text-destructive mx-auto" />}
              title={t('invitationPage.notFoundTitle')}
              body={
                <Trans i18nKey="invitationPage.notFoundBody" t={t}>
                  {say("The link may be mistyped. If you think that's a mistake,")} <SupportLink subject="Invite link issue">{say('contact support')}</SupportLink>.
                </Trans>
              }
              cta={<Button onClick={() => navigate('/')} variant="outline" className="w-full">{t('invitationPage.goToHome')}</Button>}
            />
          )}

          {ui.kind === 'expired' && (
            <ErrorState
              icon={<Clock className="h-10 w-10 text-[hsl(38_92%_50%)] mx-auto" />}
              title={t('invitationPage.expiredTitle')}
              body={
                <Trans
                  i18nKey="invitationPage.expiredBody"
                  t={t}
                  values={{ name: ui.invite.therapist_display_name }}
                  components={{ 1: <strong /> }}
                />
              }
              cta={<Button variant="outline" onClick={() => navigate('/')} className="w-full">{t('invitationPage.goToHome')}</Button>}
            />
          )}

          {ui.kind === 'already-accepted' && (
            <ErrorState
              icon={<CheckCircle2 className="h-10 w-10 text-primary mx-auto" />}
              title={t('invitationPage.alreadyAcceptedTitle')}
              body={<Trans i18nKey="invitationPage.alreadyAcceptedBody" t={t} values={{ name: ui.invite.therapist_display_name }} components={{ 1: <strong /> }} />}
              cta={<Button onClick={() => { markRouteGone(`/invite/${token}`); navigate('/my-therapist', { replace: true }); }} className="w-full">{t('invitationPage.openMyTherapist')}</Button>}
            />
          )}

          {ui.kind === 'already-declined' && (
            <ErrorState
              icon={<XCircle className="h-10 w-10 text-muted-foreground mx-auto" />}
              title={t('invitationPage.alreadyDeclinedTitle')}
              body={<Trans i18nKey="invitationPage.alreadyDeclinedBody" t={t} values={{ name: ui.invite.therapist_display_name }} components={{ 1: <strong /> }} />}
              cta={<Button variant="outline" onClick={() => navigate('/')} className="w-full">{t('invitationPage.goToHome')}</Button>}
            />
          )}

          {ui.kind === 'cancelled' && (
            <ErrorState
              icon={<Ban className="h-10 w-10 text-muted-foreground mx-auto" />}
              title={t('invitationPage.cancelledTitle')}
              body={<>{t('invitationPage.cancelledBody')}</>}
              cta={user ? (
                <Button onClick={() => navigate('/dashboard')} className="w-full">{t('invitationPage.openDashboard', 'Open Theralink')}</Button>
              ) : ui.hasAccount ? (
                <Button onClick={() => navigate('/auth')} className="w-full">{t('invitationPage.signIn', 'Sign in')}</Button>
              ) : (
                <Button onClick={() => navigate('/auth?mode=signup')} className="w-full">{t('invitationPage.signUp', 'Sign up')}</Button>
              )}
            />
          )}

          {ui.kind === 'login-required' && (
            <InviteHeader invite={ui.invite}>
              <p className="text-sm text-muted-foreground text-center">
                {ui.invite.invited_email ? (
                  <Trans
                    i18nKey="invitationPage.signInPrompt"
                    t={t}
                    values={{ email: ui.invite.invited_email }}
                    components={{ 1: <span className="font-medium text-foreground" /> }}
                  />
                ) : (
                  <>{t('invitationPage.signInPromptNoEmail')}</>
                )}
              </p>
              {(() => {
                const q = `email=${encodeURIComponent(ui.invite.invited_email)}&redirect=${encodeURIComponent(`/invite/${token}`)}`;
                // New people answer the short setup questions first; they are connected the moment the account exists.
                const signUp = () => { storePendingInvite(token); navigate('/onboarding'); };
                const signIn = () => navigate(`/auth?mode=signin&${q}`);
                const existing = ui.hasAccount === true;
                return (
                  <>
                    {existing ? (
                      <ol className="space-y-1.5 rounded-xl bg-muted/50 p-3 text-sm text-muted-foreground">
                        <li><span className="font-medium text-foreground">1.</span> {say('Sign in to your account')}</li>
                        <li><span className="font-medium text-foreground">2.</span> {say('Accept the invitation')}</li>
                        <li><span className="font-medium text-foreground">3.</span> {say('Do a one-minute check-in')}</li>
                      </ol>
                    ) : (
                      <WhatTheralinkGives therapistName={ui.invite.therapist_display_name || 'your therapist'} />
                    )}
                    <Button className="w-full" onClick={existing ? signIn : signUp}>
                      {existing ? say('Sign in to accept') : say('Create my free account')}
                    </Button>
                    <button type="button" className="w-full text-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground" onClick={existing ? signUp : signIn}>
                      {existing ? say('Use a different email') : say('I already have an account')}
                    </button>
                  </>
                );
              })()}
            </InviteHeader>
          )}

          {ui.kind === 'sender-view' && (
            <div className="space-y-4 text-center">
              <Mail className="h-9 w-9 text-primary mx-auto" />
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t('invitationPage.senderViewSentTo')}</p>
                <p className="font-medium break-all">{ui.invite.invited_email}</p>
                <p className="text-xs text-muted-foreground">
                  {ui.invite.status === 'pending' ? t('invitationPage.senderViewAwaiting') : ui.invite.status}
                </p>
              </div>
              <div className="space-y-2">
                <Button
                  className="w-full"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(window.location.href);
                      toast({ title: t('invitationPage.inviteLinkCopied'), description: t('invitationPage.shareDirectly') });
                    } catch {
                      toast({ title: t('invitationPage.couldNotCopyLink'), variant: 'destructive' });
                    }
                  }}
                >
                  {t('invitationPage.copyInviteLink')}
                </Button>
                <Button variant="outline" className="w-full" onClick={() => navigate('/therapist?view=clients')}>
                  {t('invitationPage.backToClients')}
                </Button>
              </div>
            </div>
          )}

          {ui.kind === 'email-mismatch' && (
            <InviteHeader invite={ui.invite}>
              <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                <Mail className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <p className="text-xs text-foreground">
                  <Trans
                    i18nKey="invitationPage.emailMismatchBody"
                    t={t}
                    values={{ invitedEmail: ui.invite.invited_email, currentEmail: user?.email }}
                    components={{ 1: <span className="font-mono" />, 3: <span className="font-mono" /> }}
                  />
                </p>
              </div>
              <Button
                className="w-full"
                onClick={async () => {
                  // Preserve the invite token and route back to it after auth.
                  storePendingInvite(token);
                  const { error } = await supabase.auth.signOut();
                  if (error) { toast({ title: t('invitationPage.somethingWentWrong'), variant: 'destructive' }); return; }
                  storePendingInvite(token);
                  navigate(`/auth?mode=signin&email=${encodeURIComponent(ui.invite.invited_email)}&redirect=${encodeURIComponent(`/invite/${token}`)}`, { replace: true });
                }}
              >
                {t('invitationPage.signOutAndContinueAs', { email: ui.invite.invited_email })}
              </Button>
              <p className="text-sm leading-6 text-muted-foreground">{say("If you want to keep using your current account, ask your therapist to resend the invitation to that account's email. No connection is made until you accept.")}</p>
              <Button variant="outline" onClick={() => navigate('/my-therapist')} className="w-full">{say('Keep my current account')}</Button>
            </InviteHeader>
          )}


          {(ui.kind === 'ready' || ui.kind === 'busy') && (
            <InviteHeader invite={ui.invite}>
              {ui.invite.message && (
                <blockquote className="border-l-[3px] border-forest/25 pl-3.5 text-left text-[15px] leading-relaxed text-foreground/85">
                  <span className="sr-only">{t('invitationPage.personalMessage')}: </span>
                  {ui.invite.message}
                </blockquote>
              )}
              <WhatYourTherapistSees variant="rows" shareHistory={shareHistory} onShareHistoryChange={setShareHistory} />
              <div className="space-y-2 pt-1">
                <Button onClick={handleAccept} disabled={ui.kind === 'busy'} className="h-12 w-full rounded-full text-base">
                  {ui.kind === 'busy' ? <><BrandLoader className="mr-2 h-4 w-4" /> {t('invitationPage.working')}</> : t('invitationPage.acceptInvitation')}
                </Button>
                <Button onClick={handleDecline} disabled={ui.kind === 'busy'} variant="ghost" className="h-11 w-full rounded-full text-muted-foreground">
                  {t('invitationPage.decline')}
                </Button>
              </div>
            </InviteHeader>
          )}

          {ui.kind === 'accepted' && (
            <div className="text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 text-primary mx-auto" />
              <h2 className="text-lg font-semibold">{t('invitationPage.connectedTitle')}</h2>
              <AfterAccepting>
                <p className="text-sm text-muted-foreground">{say('You can start a check-in or review your connection.')}</p>
                <Button className="w-full" onClick={() => navigate('/check-in', { replace: true })}>{say('Do my first check-in')}</Button>
                <Button variant="outline" className="w-full" onClick={() => navigate('/my-therapist', { replace: true })}>{t('invitationPage.openMyTherapist')}</Button>
              </AfterAccepting>
            </div>
          )}

          {ui.kind === 'declined' && (
            <div className="text-center space-y-3">
              <XCircle className="h-10 w-10 text-muted-foreground mx-auto" />
              <h2 className="text-lg font-semibold">{t('invitationPage.declinedTitle')}</h2>
              <p className="text-sm text-muted-foreground">
                {t('invitationPage.declinedBody', { name: ui.invite.therapist_display_name })}
              </p>
              <Button variant="outline" onClick={() => navigate('/')} className="w-full">{t('invitationPage.goToHome')}</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Asks what to share straight after connecting, then shows what comes next. */
function AfterAccepting({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation('dashboard');
  const [ask, setAsk] = useState<{ hasSaved: boolean } | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    void getSharingChoice().then((c) => { if (alive) setAsk(c.status === 'undecided' ? { hasSaved: c.hasSaved } : null); });
    return () => { alive = false; };
  }, []);
  if (ask === undefined) return <BrandLoader className="mx-auto h-6 w-6" />;
  if (!ask) return <>{children}</>;
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <h3 className="font-display text-[24px] leading-tight text-foreground">{t('sharingChoice.title', 'What can your therapist see?')}</h3>
        <p className="text-[15px] leading-relaxed text-muted-foreground">{t('sharingChoice.intro', "You're connected, and nothing is shared yet. Sharing helps them understand your week. You can change this at any time in Privacy.")}</p>
      </div>
      <SharingChoiceForm hasSaved={ask.hasSaved} onDone={() => setAsk(null)} onLater={() => setAsk(null)} />
    </div>
  );
}

function InviteHeader({ invite, children }: { invite: VerifyRow; children: React.ReactNode }) {
  const say = useSay();
  const [imgOk, setImgOk] = useState(!!invite.therapist_photo_url);
  const initials = (invite.therapist_display_name || 'T').replace(/^(Dr|Mr|Mrs|Ms|Mx|Prof)\.?\s+/i, '').charAt(0).toUpperCase() || 'T';
  return (
    <div className="space-y-5">
      <div className="text-center space-y-3">
        {invite.therapist_photo_url && imgOk ? (
          <img
            src={invite.therapist_photo_url}
            alt={invite.therapist_display_name}
            onError={() => setImgOk(false)}
            className="mx-auto h-20 w-20 rounded-full border-4 border-background object-cover"
          />
        ) : (
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-4 border-background bg-forest" aria-hidden="true">
            <span className="font-serif text-3xl text-primary-foreground">{initials}</span>
          </div>
        )}
        <div>
          <p className="text-sm text-muted-foreground">{say('Invitation from')}</p>
          <h1 className="mt-0.5 font-serif text-3xl font-normal text-foreground">
            {invite.therapist_display_name}
          </h1>
          {invite.therapist_modality && (
            <p className="mt-0.5 text-sm text-muted-foreground">{invite.therapist_modality}</p>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}


function ErrorState({
  icon, title, body, cta,
}: { icon: React.ReactNode; title: string; body: React.ReactNode; cta: React.ReactNode }) {
  return (
    <div className="text-center space-y-4">
      {icon}
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground">{body}</p>
      {cta}
    </div>
  );
}

/** For people new to Theralink: what it is and how it helps, before they sign up. */
function WhatTheralinkGives({ therapistName }: { therapistName: string }) {
  const say = useSay();
  const items = [
    { icon: MessageCircle, title: say('Message {{therapistName}}', { therapistName }), body: say('Ask questions and share how things are going between sessions.') },
    { icon: ListChecks, title: say('Practices that fit real life'), body: say('Short steps {{therapistName}} sends you, plus your own for each day.', { therapistName }) },
    { icon: LifeBuoy, title: say('Help in hard moments'), body: say('Guided steps when things feel like too much.') },
    { icon: Lock, title: say('You choose what is shared'), body: say('Your entries are private unless you choose to share them.') },
  ];
  return (
    <div className="space-y-3">
      <p className="text-sm text-foreground">
        {say("Theralink is where you keep going between sessions. It's free for you.")}
      </p>
      <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
        {items.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex items-start gap-3 p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-pale text-forest" aria-hidden="true">
              <Icon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-foreground">{title}</span>
              <span className="block text-[13px] text-muted-foreground">{body}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="flex items-center gap-2 rounded-xl bg-sage-pale p-3 text-[13px] text-foreground">
        <Link2 className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
        <span>{say("You'll be connected to {{therapistName}} as soon as you sign up.", { therapistName })}</span>
      </p>
    </div>
  );
}
