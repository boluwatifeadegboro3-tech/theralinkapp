import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserPlus, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import { SupportLink } from '@/components/shared/SupportLink';

type JoinState =
  | 'loading'
  | 'login-required'
  | 'ready-to-accept'
  | 'accepting'
  | 'success'
  | 'error'
  | 'expired';

export default function JoinTherapist() {
  const { token } = useParams<{ token: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [state, setState] = useState<JoinState>('loading');
  const [therapistName, setTherapistName] = useState('');
  const didLookup = useRef(false);
  const didAccept = useRef(false);

  // Look up the token exactly once. Do NOT consume it here — only look it up.
  useEffect(() => {
    if (!token) {
      setState('error');
      return;
    }
    if (didLookup.current) return;
    didLookup.current = true;

    (async () => {
      const { data: tokenData, error } = await supabase
        .rpc('lookup_invite_token', { p_token: token });

      if (error || !tokenData || tokenData.length === 0) {
        setState('error');
        return;
      }
      const row = tokenData[0];

      // Get therapist display name (used in every state)
      const { data: profile } = await supabase
        .from('profiles')
        .select('nickname, public_display_name')
        .eq('id', row.therapist_user_id)
        .single();
      const displayName =
        (profile as any)?.public_display_name || profile?.nickname || 'Your therapist';
      setTherapistName(displayName);

      // Token already consumed. if the signed-in user is the one who accepted it,
      // route them straight to the therapist relationship instead of showing "invalid".
      if (row.used_by) {
        if (user && row.used_by === user.id) {
          navigate('/my-therapist', { replace: true });
          return;
        }
        // Otherwise, offer a graceful path (already used by someone else, or not signed in).
        setState('error');
        return;
      }

      if (new Date(row.expires_at) < new Date()) {
        setState('expired');
        return;
      }

      if (!user) {
        setState('login-required');
        return;
      }
      // Waiting for explicit user click — never consume on mount.
      setState('ready-to-accept');
    })();
  }, [token, user, navigate]);


  const handleAccept = async () => {
    if (!token || didAccept.current) return;
    didAccept.current = true;
    setState('accepting');

    const { error: acceptError } = await supabase
      .rpc('accept_invite_token', { p_token: token });

    if (acceptError) {
      if (acceptError.message?.includes('already') || (acceptError as any).code === '23505') {
        toast({
          title: 'Already connected',
          description: 'You are already connected with this therapist.',
        });
        navigate('/my-therapist');
        return;
      }
      setState('error');
      return;
    }
    setState('success');
    toast({
      title: 'Connected!',
      description: `You are now connected with ${therapistName}.`,
    });
    setTimeout(() => navigate('/my-therapist'), 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="max-w-sm w-full">
        <CardContent className="p-8 text-center space-y-4">
          {state === 'loading' && (
            <>
              <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
              <p className="text-muted-foreground">Verifying invite...</p>
            </>
          )}

          {state === 'login-required' && (
            <>
              <UserPlus className="h-10 w-10 text-primary mx-auto" />
              <h2 className="text-lg font-semibold">{therapistName} invited you</h2>
              <p className="text-sm text-muted-foreground">
                Sign in or create a free Theralink account to connect.
              </p>
              <Button
                onClick={() => navigate(`/auth?redirect=/join/${token}`)}
                className="w-full"
              >
                Sign in or sign up
              </Button>
            </>
          )}

          {state === 'ready-to-accept' && (
            <>
              <UserPlus className="h-10 w-10 text-primary mx-auto" />
              <h2 className="text-lg font-semibold">{therapistName} invited you</h2>
              <p className="text-sm text-muted-foreground">
                Accepting will connect your Theralink account to your therapist.
              </p>
              <Button onClick={handleAccept} className="w-full">
                Accept invite
              </Button>
              <Button variant="ghost" onClick={() => navigate('/dashboard')} className="w-full">
                Not now
              </Button>
            </>
          )}

          {state === 'accepting' && (
            <>
              <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
              <p className="text-muted-foreground">Connecting you with {therapistName}...</p>
            </>
          )}

          {state === 'success' && (
            <>
              <CheckCircle className="h-10 w-10 text-[hsl(var(--success,142_70%_45%))] mx-auto" />
              <h2 className="text-lg font-semibold">Connected!</h2>
              <p className="text-sm text-muted-foreground">
                You are now connected with {therapistName}. Redirecting...
              </p>
            </>
          )}

          {state === 'error' && (
            <>
              <AlertTriangle className="h-10 w-10 text-destructive mx-auto" />
              <h2 className="text-lg font-semibold">This invite can't be used</h2>
              <p className="text-sm text-muted-foreground">
                It may have already been accepted or been sent to a different email address.
                If you think that's a mistake,{' '}
                <SupportLink subject="Invite link issue">contact the Theralink team</SupportLink>.
              </p>
              {user ? (
                <Button onClick={() => navigate('/my-therapist')} className="w-full">
                  Open my therapist page
                </Button>
              ) : (
                <Button variant="outline" onClick={() => navigate('/auth')} className="w-full">
                  Sign in
                </Button>
              )}

            </>
          )}

          {state === 'expired' && (
            <>
              <AlertTriangle className="h-10 w-10 text-[hsl(38_92%_50%)] mx-auto" />
              <h2 className="text-lg font-semibold">Invite expired</h2>
              <p className="text-sm text-muted-foreground">
                This invite link has expired. Ask your therapist for a new one, or{' '}
                <SupportLink subject="Expired invite">contact support</SupportLink>.
              </p>
              <Button variant="outline" onClick={() => navigate('/')} className="w-full">
                Go to home
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
