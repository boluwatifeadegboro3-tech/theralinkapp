import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserPlus, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';

type JoinState = 'loading' | 'login-required' | 'accepting' | 'success' | 'error' | 'expired';

export default function JoinTherapist() {
  const { token } = useParams<{ token: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [state, setState] = useState<JoinState>('loading');
  const [therapistName, setTherapistName] = useState('');

  useEffect(() => {
    if (!token) {
      setState('error');
      return;
    }

    const checkToken = async () => {
      // Use secure RPC to look up token (no direct table access)
      const { data: tokenData, error } = await supabase
        .rpc('lookup_invite_token', { p_token: token });

      if (error || !tokenData || tokenData.length === 0) {
        setState('error');
        return;
      }

      const row = tokenData[0];

      if (row.used_by) {
        setState('error');
        return;
      }

      if (new Date(row.expires_at) < new Date()) {
        setState('expired');
        return;
      }

      // Get therapist name
      const { data: profile } = await supabase
        .from('profiles')
        .select('nickname')
        .eq('id', row.therapist_user_id)
        .single();

      setTherapistName(profile?.nickname || 'Your therapist');

      if (!user) {
        setState('login-required');
        return;
      }

      setState('accepting');

      // Use secure RPC to accept invite (creates connection + marks token used)
      const { error: acceptError } = await supabase
        .rpc('accept_invite_token', { p_token: token });

      if (acceptError) {
        if (acceptError.message?.includes('already') || acceptError.code === '23505') {
          toast({ title: 'Already connected', description: 'You are already connected with this therapist.' });
          navigate('/my-therapist');
          return;
        }
        setState('error');
        return;
      }

      setState('success');
      toast({ title: 'Connected!', description: `You are now connected with ${therapistName}.` });
      setTimeout(() => navigate('/my-therapist'), 2000);
    };

    checkToken();
  }, [token, user]);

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
                Sign in or create an account to connect with your therapist.
              </p>
              <Button onClick={() => navigate(`/auth?redirect=/join/${token}`)} className="w-full">
                Sign in to accept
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
              <h2 className="text-lg font-semibold">Invalid Invite</h2>
              <p className="text-sm text-muted-foreground">
                This invite link is invalid or has already been used.
              </p>
              <Button variant="outline" onClick={() => navigate('/')}>
                Go to home
              </Button>
            </>
          )}

          {state === 'expired' && (
            <>
              <AlertTriangle className="h-10 w-10 text-[hsl(38_92%_50%)] mx-auto" />
              <h2 className="text-lg font-semibold">Invite Expired</h2>
              <p className="text-sm text-muted-foreground">
                This invite link has expired. Ask your therapist for a new one.
              </p>
              <Button variant="outline" onClick={() => navigate('/')}>
                Go to home
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
