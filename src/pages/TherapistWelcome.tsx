import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { OutcomesList } from '@/components/therapist/demo/OutcomesList';
import { SessionSavingsCard } from '@/components/therapist/demo/SessionSavingsCard';
import { DEMO_OUTCOMES } from '@/data/demoTherapistClient';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function TherapistWelcome() {
  usePageMeta({ title: 'Welcome to TheraLink — Therapist', description: 'See what TheraLink helps you do.' });
  const navigate = useNavigate();
  const { user } = useAuth();

  const markSeen = async () => {
    if (!user) return;
    try {
      await (supabase as any)
        .from('profiles')
        .update({ therapist_welcome_seen_at: new Date().toISOString() })
        .eq('id', user.id);
    } catch {
      /* no-op */
    }
  };

  const goDemo = async () => {
    await markSeen();
    navigate('/therapist/demo-client');
  };

  const goClientExperience = async () => {
    await markSeen();
    navigate('/therapist/demo-client-experience');
  };

  const skip = async () => {
    await markSeen();
    navigate('/therapist');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-5 py-10 md:py-16">
        <p
          className="text-[11px] uppercase tracking-[0.18em] mb-3"
          style={{ color: 'hsl(var(--primary))' }}
        >
          Welcome to TheraLink
        </p>
        <h1 className="font-display text-3xl md:text-4xl leading-tight text-foreground">
          Know how your clients are doing{' '}
          <em className="italic text-primary not-italic font-normal">
            between sessions.
          </em>
        </h1>
        <p className="mt-3 text-muted-foreground max-w-lg">
          That's the gap TheraLink closes — the 6 days and 23 hours between
          appointments.
        </p>

        <section className="mt-10 rounded-2xl border border-card-border bg-card p-6 md:p-8">
          <h2 className="text-sm font-semibold text-foreground mb-4">
            What TheraLink helps you do
          </h2>
          <OutcomesList items={DEMO_OUTCOMES} />
        </section>

        <div className="mt-6">
          <SessionSavingsCard variant="hero" />
        </div>

        <div className="mt-10 flex flex-col gap-3">
          <Button size="lg" className="h-12 gap-2" onClick={goDemo}>
            See a sample client
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-12"
            onClick={goClientExperience}
          >
            View the client experience
          </Button>
          <button
            type="button"
            onClick={skip}
            className="mx-auto mt-1 text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
          >
            Skip to my console
          </button>
        </div>
      </div>
    </div>
  );
}
