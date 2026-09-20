import { useEffect } from 'react';
import { channelId } from '@/lib/realtime';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Clock, CheckCircle2, XCircle, Mail, LogOut, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useAuth } from '@/lib/auth';
import { useTherapistApplicationStatus } from '@/hooks/useTherapistApplicationStatus';

export default function TherapistPending() {
  const navigate = useNavigate();
  const { user, signOut, loading: authLoading } = useAuth();
  const { status, rejectionReason, loading, refetch } = useTherapistApplicationStatus(user?.id);

  // Redirect unauthenticated users
  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  // Auto-redirect if approved or no application
  useEffect(() => {
    if (loading) return;
    if (status === 'approved') navigate('/therapist');
    if (status === 'none') navigate('/dashboard');
  }, [status, loading, navigate]);

  // Realtime + polling: route the therapist into the console the moment
  // their application flips to approved, without requiring a sign-out.
  useEffect(() => {
    if (!user?.id) return;
    const channel = supabase
      .channel(`therapist-app-${user.id}-${channelId()}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'therapist_applications', filter: `user_id=eq.${user.id}` },
        (payload: any) => {
          if (payload?.new?.status === 'approved') {
            refetch();
            navigate('/therapist');
          }
        },
      )
      .subscribe();
    const poll = setInterval(() => { refetch(); }, 30000);
    return () => { supabase.removeChannel(channel); clearInterval(poll); };
  }, [user?.id, navigate, refetch]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <TheralinkLogo size="sm" />
            <span className="font-semibold text-foreground">Theralink</span>
          </button>
          <Button variant="ghost" size="sm" onClick={handleSignOut}>
            <LogOut className="h-4 w-4 mr-1" /> Sign out
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-2xl">
        {status === 'pending' && (
          <Card className="border-primary/30 bg-primary/5">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Application under review</CardTitle>
              <CardDescription className="text-base mt-2">
                Thanks for applying to join Theralink as a clinician. Our team is reviewing your credentials.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-lg border border-border bg-card p-4 space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-foreground">Application received</p>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      Signed in as <span className="font-mono">{user?.email}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-foreground">Typical review time</p>
                    <p className="text-muted-foreground text-xs mt-0.5">usually within minutes, up to 24 hours. We'll email you when a decision is made.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-foreground">Your console unlocks once approved</p>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      You'll automatically be routed to the Therapist Console at next sign-in.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-muted/40 border border-border p-4">
                <p className="text-sm text-foreground font-medium mb-1">Want to use the app while you wait?</p>
                <p className="text-xs text-muted-foreground">
                  Try Theralink the way clients do. check ins, Moments, the AI companion. It's the fastest way to understand the experience your clients will have.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  className="flex-1"
                  onClick={() => {
                    try { sessionStorage.setItem('therapist_preview_client', '1'); } catch {}
                    navigate('/dashboard?as=client');
                  }}
                >
                  Explore Theralink while you wait
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => navigate('/contact')}
                >
                  <Mail className="h-4 w-4 mr-2" /> Contact support
                </Button>
              </div>
              <p className="text-xs text-muted-foreground text-center">
                Or email <a href="mailto:info@theralinkapp.me?subject=Therapist%20application%20status" className="font-medium text-primary underline underline-offset-4">info@theralinkapp.me</a>
              </p>
              <Button variant="ghost" size="sm" className="w-full" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" /> Sign out
              </Button>
            </CardContent>
          </Card>
        )}

        {status === 'rejected' && (
          <Card className="border-destructive/30 bg-destructive/5">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                <XCircle className="h-8 w-8 text-destructive" />
              </div>
              <CardTitle className="text-2xl">Application not approved</CardTitle>
              <CardDescription className="text-base mt-2">
                We were unable to approve your application at this time.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {rejectionReason && (
                <div className="rounded-lg border border-border bg-card p-4">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Reason</p>
                  <p className="text-sm text-foreground">{rejectionReason}</p>
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-2">
                <Button className="flex-1" onClick={() => navigate('/therapist-signup')}>
                  Re-apply
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => navigate('/contact')}>
                  <Mail className="h-4 w-4 mr-2" /> Contact support
                </Button>
              </div>
              <p className="text-xs text-muted-foreground text-center">
                Or email <a href="mailto:info@theralinkapp.me?subject=Application%20not%20approved" className="font-medium text-primary underline underline-offset-4">info@theralinkapp.me</a>
              </p>
              <Button variant="ghost" className="w-full" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" /> Sign out
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
