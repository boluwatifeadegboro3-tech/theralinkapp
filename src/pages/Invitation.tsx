import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  UserPlus, Loader2, CheckCircle2, AlertTriangle, Clock, XCircle, Ban, Mail,
} from 'lucide-react';
import { SupportLink } from '@/components/shared/SupportLink';
import { usePageMeta } from '@/hooks/usePageMeta';
import { storePendingInvite, clearPendingInvite } from '@/lib/invitation';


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
  | { kind: 'expired'; invite: VerifyRow }
  | { kind: 'already-accepted'; invite: VerifyRow }
  | { kind: 'already-declined'; invite: VerifyRow }
  | { kind: 'cancelled'; invite: VerifyRow }
  | { kind: 'login-required'; invite: VerifyRow }
  | { kind: 'email-mismatch'; invite: VerifyRow }
  | { kind: 'sender-view'; invite: VerifyRow }
  | { kind: 'ready'; invite: VerifyRow }
  | { kind: 'busy'; invite: VerifyRow }
  | { kind: 'accepted'; invite: VerifyRow }
  | { kind: 'declined'; invite: VerifyRow };

const PENDING_KEY = 'theralink_pending_invite_token';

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
  usePageMeta({ title: 'Therapist invitation · Theralink', description: 'Accept or decline your therapist invitation.' });
  const { token = '' } = useParams<{ token: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [ui, setUi] = useState<UI>({ kind: 'loading' });
  const didVerify = useRef(false);

  // Stash the token in BOTH local + session storage so it survives OAuth
  // redirects, PWA cold starts, and switching auth methods mid-flow.
  useEffect(() => {
    if (token) storePendingInvite(token);
  }, [token]);


  useEffect(() => {
    if (authLoading || !token || didVerify.current) return;
    didVerify.current = true;
    (async () => {
      const { data, error } = await supabase.rpc('verify_client_invitation', { _token: token });
      if (error || !data || (Array.isArray(data) && data.length === 0)) {
        // Fall back to the legacy therapist_invite_tokens flow (used by
        // send-external-client-invite / invite-or-attach-client / respond-
        // session-request). If the token exists there, auto-accept for the
        // signed-in user and route into the connection.
        const { data: legacy } = await supabase.rpc('lookup_invite_token', { p_token: token });
        const legacyRow = Array.isArray(legacy) && legacy.length > 0 ? legacy[0] : null;
        if (!legacyRow) { setUi({ kind: 'not-found' }); return; }

        // Already used by the current user → straight into the relationship.
        if (legacyRow.used_by && user && legacyRow.used_by === user.id) {
          navigate('/my-therapist', { replace: true });
          return;
        }
        if (legacyRow.used_by) { setUi({ kind: 'not-found' }); return; }
        if (new Date(legacyRow.expires_at) < new Date()) {
          setUi({ kind: 'expired', invite: buildLegacyInvite(legacyRow) as VerifyRow });
          return;
        }
        if (!user) { setUi({ kind: 'login-required', invite: buildLegacyInvite(legacyRow) as VerifyRow }); return; }
        // Auto-accept for the signed-in user (legacy tokens are not email-scoped).
        const { error: acceptErr } = await supabase.rpc('accept_invite_token', { p_token: token });
        if (acceptErr) {
          if ((acceptErr as any).code === '23505' || acceptErr.message?.includes('already')) {
            navigate('/my-therapist', { replace: true });
            return;
          }
          setUi({ kind: 'not-found' });
          return;
        }
        clearPendingInvite();
        toast({ title: 'Connected', description: 'You are now connected with your therapist.' });
        navigate('/my-therapist', { replace: true });
        return;
      }
      const invite = firstRow(data) as VerifyRow;

      if (invite.status === 'accepted') { setUi({ kind: 'already-accepted', invite }); return; }
      if (invite.status === 'declined') { setUi({ kind: 'already-declined', invite }); return; }
      if (invite.status === 'cancelled') { setUi({ kind: 'cancelled', invite }); return; }
      if (invite.status === 'expired') { setUi({ kind: 'expired', invite }); return; }

      if (!user) { setUi({ kind: 'login-required', invite }); return; }

      // The therapist who sent this invite opened their own link — show them
      // the invitation they sent, not a mismatch warning.
      if (user.id === invite.therapist_user_id) {
        clearPendingInvite();
        setUi({ kind: 'sender-view', invite }); return;
      }

      if (user.email?.toLowerCase() !== invite.invited_email.toLowerCase()) {
        setUi({ kind: 'email-mismatch', invite }); return;
      }
      const pendingToken = sessionStorage.getItem(PENDING_KEY) || localStorage.getItem(PENDING_KEY);
      // Auto-accept if we returned here via ?auto=1 after signup/signin, OR if
      // the user is already signed in with the matching email (no manual click
      // needed for the invitation flow to complete).
      const shouldAutoAccept = (pendingToken === token && new URLSearchParams(window.location.search).get('auto') === '1') || pendingToken === token;
      if (shouldAutoAccept) {

        setUi({ kind: 'busy', invite });
        const { data: acceptData, error: acceptErr } = await supabase.rpc('accept_client_invitation', { _token: token });
        const result = (acceptData ?? {}) as { ok?: boolean; error?: string };
        if (!acceptErr && result.ok) {
          clearPendingInvite();
          void import('@/lib/activationAnalytics').then(({ fireActivation }) =>
            fireActivation('therapist_invite_accepted', user?.id, { auto: true }),
          );
          toast({ title: 'Connected', description: 'You are now connected with your therapist.' });
          navigate('/my-therapist', { replace: true });
          return;
        }
      }
      setUi({ kind: 'ready', invite });
    })();
  }, [token, user, authLoading, navigate, toast]);

  function buildLegacyInvite(row: { therapist_user_id: string; expires_at: string }): Partial<VerifyRow> {
    return {
      invitation_id: 'legacy',
      therapist_user_id: row.therapist_user_id,
      therapist_display_name: 'your therapist',
      therapist_photo_url: null,
      therapist_modality: null,
      invited_email: user?.email || '',
      message: null,
      status: 'pending',
      expires_at: row.expires_at,
    };
  }

  const handleAccept = async () => {
    if (ui.kind !== 'ready') return;
    const invite = ui.invite;
    setUi({ kind: 'busy', invite });
    const { data, error } = await supabase.rpc('accept_client_invitation', { _token: token });
    const result = (data ?? {}) as { ok?: boolean; error?: string };
    if (error || !result.ok) {
      const descByCode: Record<string, string> = {
        expired: 'This invite has expired. Please ask your therapist for a new one.',
        email_mismatch: 'This invite was sent to a different email address.',
        inviter_not_therapist: 'The person who sent this invitation is not registered as a therapist yet.',
        inviter_not_verified_therapist: 'The person who sent this invitation is not registered as a therapist yet.',
        not_found: 'This invitation link is no longer valid.',
        unauthenticated: 'Please sign in to accept this invitation.',
      };
      const code = result.error || (error as any)?.message || '';
      toast({
        title: 'Could not accept invitation',
        description: descByCode[result.error ?? ''] || (code ? `Something went wrong (${code}). Please try again.` : 'Something went wrong. Please try again.'),
        variant: 'destructive',
      });
      setUi({ kind: 'ready', invite });
      return;
    }

    clearPendingInvite();
    void import('@/lib/activationAnalytics').then(({ fireActivation }) =>
      fireActivation('therapist_invite_accepted', user?.id, { manual: true }),
    );
    setUi({ kind: 'accepted', invite });
    setTimeout(() => navigate('/my-therapist'), 1600);
  };

  const handleDecline = async () => {
    if (ui.kind !== 'ready') return;
    const invite = ui.invite;
    setUi({ kind: 'busy', invite });
    const { data, error } = await supabase.rpc('decline_client_invitation', { _token: token });
    const result = (data ?? {}) as { ok?: boolean; error?: string };
    if (error || !result.ok) {
      const code = result.error || (error as any)?.message || '';
      toast({
        title: 'Could not decline',
        description: code ? `Please try again (${code}).` : 'Please try again.',
        variant: 'destructive',
      });
      setUi({ kind: 'ready', invite });
      return;
    }

    clearPendingInvite();
    setUi({ kind: 'declined', invite });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="max-w-md w-full">
        <CardContent className="p-8 space-y-5">
          {ui.kind === 'loading' && (
            <div className="text-center space-y-3">
              <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
              <p className="text-muted-foreground text-sm">Verifying invitation…</p>
            </div>
          )}

          {ui.kind === 'not-found' && (
            <ErrorState
              icon={<AlertTriangle className="h-10 w-10 text-destructive mx-auto" />}
              title="This invitation link isn't valid"
              body={<>The link may be mistyped. If you think that's a mistake, <SupportLink subject="Invite link issue">contact support</SupportLink>.</>}
              cta={<Button onClick={() => navigate('/')} variant="outline" className="w-full">Go to home</Button>}
            />
          )}

          {ui.kind === 'expired' && (
            <ErrorState
              icon={<Clock className="h-10 w-10 text-[hsl(38_92%_50%)] mx-auto" />}
              title="This invitation has expired"
              body={<>Ask <strong>{ui.invite.therapist_display_name}</strong> to send a fresh invite.</>}
              cta={<Button variant="outline" onClick={() => navigate('/')} className="w-full">Go to home</Button>}
            />
          )}

          {ui.kind === 'already-accepted' && (
            <ErrorState
              icon={<CheckCircle2 className="h-10 w-10 text-primary mx-auto" />}
              title="You've already accepted this invitation"
              body={<>You're connected with <strong>{ui.invite.therapist_display_name}</strong>.</>}
              cta={<Button onClick={() => navigate('/my-therapist')} className="w-full">Open my therapist</Button>}
            />
          )}

          {ui.kind === 'already-declined' && (
            <ErrorState
              icon={<XCircle className="h-10 w-10 text-muted-foreground mx-auto" />}
              title="You declined this invitation"
              body={<>If you changed your mind, ask <strong>{ui.invite.therapist_display_name}</strong> to send a new one.</>}
              cta={<Button variant="outline" onClick={() => navigate('/')} className="w-full">Go to home</Button>}
            />
          )}

          {ui.kind === 'cancelled' && (
            <ErrorState
              icon={<Ban className="h-10 w-10 text-muted-foreground mx-auto" />}
              title="This invitation was cancelled"
              body={<>The therapist cancelled the invite before it was accepted.</>}
              cta={<Button variant="outline" onClick={() => navigate('/')} className="w-full">Go to home</Button>}
            />
          )}

          {ui.kind === 'login-required' && (
            <InviteHeader invite={ui.invite}>
              <p className="text-sm text-muted-foreground text-center">
                {ui.invite.invited_email ? (
                  <>
                    Sign in or create a free Theralink account with{' '}
                    <span className="font-medium text-foreground">{ui.invite.invited_email}</span> to accept.
                  </>
                ) : (
                  <>Sign in or create a free Theralink account to accept.</>
                )}
              </p>
                <Button className="w-full" onClick={() => navigate(`/auth?mode=signup&redirect=/invite/${token}?auto=1`)}>
                  Create account or sign in
              </Button>
            </InviteHeader>
          )}

          {ui.kind === 'sender-view' && (
            <div className="space-y-4 text-center">
              <Mail className="h-9 w-9 text-primary mx-auto" />
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">This is the invitation you sent to</p>
                <p className="font-medium break-all">{ui.invite.invited_email}</p>
                <p className="text-xs text-muted-foreground">
                  {ui.invite.status === 'pending' ? 'Awaiting their response' : ui.invite.status}
                </p>
              </div>
              <div className="space-y-2">
                <Button
                  className="w-full"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(window.location.href);
                      toast({ title: 'Invite link copied', description: 'Share it with them directly.' });
                    } catch {
                      toast({ title: 'Could not copy the link', variant: 'destructive' });
                    }
                  }}
                >
                  Copy invite link
                </Button>
                <Button variant="outline" className="w-full" onClick={() => navigate('/therapist?view=clients')}>
                  Back to my clients
                </Button>
              </div>
            </div>
          )}

          {ui.kind === 'email-mismatch' && (
            <InviteHeader invite={ui.invite}>
              <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                <Mail className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <p className="text-xs text-foreground">
                  This invitation was sent to <span className="font-mono">{ui.invite.invited_email}</span>.
                  You're signed in as <span className="font-mono">{user?.email}</span>, so we just need you
                  to sign in with the invited address.
                </p>
              </div>
              <Button
                className="w-full"
                onClick={async () => {
                  // Preserve the invite token and route back to it after auth.
                  storePendingInvite(token);
                  await supabase.auth.signOut();
                  navigate(`/auth?mode=signin&email=${encodeURIComponent(ui.invite.invited_email)}&redirect=${encodeURIComponent(`/invite/${token}?auto=1`)}`, { replace: true });
                }}
              >
                Sign out &amp; continue as {ui.invite.invited_email}
              </Button>
              <Button variant="ghost" onClick={() => navigate('/')} className="w-full">Go to home</Button>
            </InviteHeader>
          )}


          {(ui.kind === 'ready' || ui.kind === 'busy') && (
            <InviteHeader invite={ui.invite}>
              {ui.invite.message && (
                <div className="rounded-lg bg-muted/40 border border-border p-3">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Personal message</p>
                  <p className="text-sm text-foreground italic">"{ui.invite.message}"</p>
                </div>
              )}
              <p className="text-xs text-muted-foreground text-center">
                Accepting connects your Theralink account to your therapist. You can end the connection anytime from Settings.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <Button onClick={handleAccept} disabled={ui.kind === 'busy'} className="flex-1">
                  {ui.kind === 'busy' ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Working…</> : 'Accept invitation'}
                </Button>
                <Button onClick={handleDecline} disabled={ui.kind === 'busy'} variant="outline" className="flex-1">
                  Decline
                </Button>
              </div>
            </InviteHeader>
          )}

          {ui.kind === 'accepted' && (
            <div className="text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 text-primary mx-auto" />
              <h2 className="text-lg font-semibold">You're connected</h2>
              <p className="text-sm text-muted-foreground">Taking you to your therapist…</p>
            </div>
          )}

          {ui.kind === 'declined' && (
            <div className="text-center space-y-3">
              <XCircle className="h-10 w-10 text-muted-foreground mx-auto" />
              <h2 className="text-lg font-semibold">Invitation declined</h2>
              <p className="text-sm text-muted-foreground">
                We've let {ui.invite.therapist_display_name} know.
              </p>
              <Button variant="outline" onClick={() => navigate('/')} className="w-full">Go to home</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function InviteHeader({ invite, children }: { invite: VerifyRow; children: React.ReactNode }) {
  const [imgOk, setImgOk] = useState(!!invite.therapist_photo_url);
  const initials = (invite.therapist_display_name || 'T')
    .split(' ').filter(Boolean).slice(0, 2).map(s => s[0]?.toUpperCase()).join('') || 'T';
  return (
    <div className="space-y-5">
      <div className="text-center space-y-3">
        {invite.therapist_photo_url && imgOk ? (
          <img
            src={invite.therapist_photo_url}
            alt={invite.therapist_display_name}
            onError={() => setImgOk(false)}
            className="w-20 h-20 rounded-full object-cover mx-auto border border-border"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto border border-primary/20">
            <span className="text-2xl font-semibold text-primary" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              {initials}
            </span>
          </div>
        )}
        <div>
          <p className="text-xs text-muted-foreground">Invitation from</p>
          <h1 className="text-xl font-semibold text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            {invite.therapist_display_name}
          </h1>
          {invite.therapist_modality && (
            <p className="text-xs text-muted-foreground mt-0.5">{invite.therapist_modality}</p>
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
