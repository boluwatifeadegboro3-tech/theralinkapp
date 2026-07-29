import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

/**
 * Polished post-submission screen shown to therapists after their application
 * is received. Calm, professional — no confetti, no toast.
 *
 * Used both by the (Turn B) new onboarding flow and can replace the inline
 * "done" state in TherapistIntake.
 */
export function TherapistSubmittedScreen({ email }: { email?: string | null }) {
  const navigate = useNavigate();

  return (
    <main className="container mx-auto px-4 py-12 max-w-2xl">
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader className="text-center pb-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Your application is with our clinical review team
          </CardTitle>
          <CardDescription className="text-base mt-2">
            Thank you for taking the time to apply. Every application is read carefully by a member of our team.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg border border-border bg-card p-4 space-y-3 text-sm">
            <Row icon={<CheckCircle2 className="h-4 w-4 text-primary" />} title="Application received">
              {email ? <>Signed in as <span className="font-mono">{email}</span></> : 'Your submission is safely on file.'}
            </Row>
            <Row icon={<Clock className="h-4 w-4 text-muted-foreground" />} title="Typical review time">
              usually within minutes, up to 24 hours. We prioritise care over speed. some applications take a little longer.
            </Row>
            <Row icon={<ShieldCheck className="h-4 w-4 text-muted-foreground" />} title="What happens next">
              A clinical reviewer verifies your credentials, then your Therapist Console unlocks automatically at next sign-in.
            </Row>
            <Row icon={<Mail className="h-4 w-4 text-muted-foreground" />} title="How we'll reach you">
              You'll receive an email decision. If we need anything else, we'll write to you directly. please don't message support to check status.
            </Row>
          </div>

          <div className="rounded-lg bg-muted/40 border border-border p-4">
            <p className="text-sm text-foreground font-medium mb-1">While you wait</p>
            <p className="text-xs text-muted-foreground">
              You're welcome to experience Theralink the way clients do. It's the fastest way to understand what your future clients will feel.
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
            <Button variant="outline" className="flex-1" onClick={() => navigate('/contact')}>
              <Mail className="h-4 w-4 mr-2" /> Contact support
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Or email <a href="mailto:info@theralinkapp.me?subject=Therapist%20application" className="font-medium text-primary underline underline-offset-4">info@theralinkapp.me</a>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

function Row({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div>
        <p className="font-medium text-foreground">{title}</p>
        <p className="text-muted-foreground text-xs mt-0.5">{children}</p>
      </div>
    </div>
  );
}
