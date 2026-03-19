import { CheckCircle2, Shield, Brain, HeartHandshake } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/Footer';
import { LanguageSelector } from '@/components/LanguageSelector';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useEffect } from 'react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useAnalytics } from '@/hooks/useAnalytics';

const REFERRAL_CODE_KEY = 'theralink_referral_code';

export default function Landing() {
  usePageMeta(PAGE_META.landing);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { trackPageView } = useAnalytics();

  useEffect(() => {
    trackPageView('landing', {});
  }, []);

  useEffect(() => {
    const refCode = searchParams.get('ref');
    if (refCode && refCode.length >= 6) {
      localStorage.setItem(REFERRAL_CODE_KEY, refCode.toUpperCase());
    }
  }, [searchParams]);

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  if (loading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const problemPoints = [
    'Clients struggle with emotional regulation',
    'Important insights are forgotten between sessions',
    "Homework isn\u2019t always followed through",
    'Sessions start without context',
    'Therapists lack visibility between appointments',
  ];

  const solutionBlocks = [
    {
      icon: Brain,
      title: 'Emotional regulation support',
      description:
        'Clients access structured tools to help them manage difficult moments between sessions.',
    },
    {
      icon: HeartHandshake,
      title: 'Therapist insight tools',
      description:
        'Therapists can see engagement patterns and reflections to better understand progress.',
    },
    {
      icon: Shield,
      title: 'Better prepared sessions',
      description:
        'Clients arrive more aware and engaged, allowing deeper therapeutic work.',
    },
  ];

  const steps = [
    {
      n: '1',
      title: 'Invite clients',
      description:
        'Therapists choose suitable clients who may benefit from between-session support.',
    },
    {
      n: '2',
      title: 'Clients engage between sessions',
      description:
        'Clients use emotional regulation tools and guided reflections.',
    },
    {
      n: '3',
      title: 'Prepare more effectively',
      description: 'Therapists review simple insights before sessions.',
    },
  ];

  const therapistBenefits = [
    'Improve client engagement between sessions',
    'Support emotional regulation between sessions',
    'Reduce session catch-up time',
    'Strengthen therapy continuity',
    'Support therapeutic progress outside sessions',
  ];

  const trustPoints = [
    'Clients control what they share',
    'No therapy session recordings',
    'Not a replacement for therapy',
    'Privacy-focused design',
    'GDPR aware development',
  ];

  const quotes = [
    {
      text: 'This could really help clients stay engaged between sessions.',
      attr: 'Therapist, Early Feedback',
    },
    {
      text: 'I like the idea of improving between-session support.',
      attr: 'Therapist, Early Feedback',
    },
    {
      text: 'Interesting concept for emotional regulation work.',
      attr: 'Therapist, Early Feedback',
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Header ── */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TheralinkLogo size="sm" />
            <span className="font-semibold text-sm text-foreground tracking-wide">THERALINK</span>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSelector />
            <Button variant="ghost" size="sm" asChild>
              <Link to="/auth">Sign in</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">

        {/* ── 1. HERO ── */}
        <section className="py-20 md:py-28 px-4">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-sm font-medium text-primary uppercase tracking-widest mb-6">
              Theralink
            </p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6 text-balance">
              Strengthen therapy between sessions
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-xl mx-auto">
              Theralink helps therapists support clients between sessions with emotional regulation
              tools and structured engagement support.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
              <Button variant="hero" size="xl" asChild>
                <Link to="/questionnaire">Start using Theralink</Link>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <a href="#how-it-works">See how it works</a>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">Built with therapist feedback.</p>
          </div>
        </section>

        {/* ── 2. PROBLEM ── */}
        <section className="py-16 md:py-20 px-4 bg-muted/40">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4 text-center">
              Therapy doesn't stop when the session ends.
            </h2>
            <p className="text-muted-foreground text-center mb-10">
              Most therapeutic challenges happen between sessions:
            </p>
            <ul className="space-y-4 mb-10">
              {problemPoints.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-foreground">{point}</span>
                </li>
              ))}
            </ul>
            <p className="text-center text-foreground font-medium text-lg">
              Theralink helps bridge this gap.
            </p>
          </div>
        </section>

        {/* ── 3. SOLUTION ── */}
        <section className="py-16 md:py-20 px-4">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-12">
              Designed to support real therapeutic work
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {solutionBlocks.map((block) => (
                <div key={block.title} className="flex flex-col gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <block.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">{block.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{block.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 4. HOW IT WORKS ── */}
        <section id="how-it-works" className="py-16 md:py-20 px-4 bg-muted/40">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-12">
              How therapists use Theralink
            </h2>
            <div className="space-y-10">
              {steps.map((step) => (
                <div key={step.n} className="flex items-start gap-5">
                  <div className="w-10 h-10 rounded-full gradient-calm flex items-center justify-center shrink-0 shadow-sm">
                    <span className="text-sm font-bold text-primary-foreground">{step.n}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">{step.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 5. THERAPIST BENEFITS ── */}
        <section className="py-16 md:py-20 px-4">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-4">
              Built to support your clinical work
            </h2>
            <p className="text-muted-foreground text-center mb-10">
              Theralink helps therapists:
            </p>
            <ul className="space-y-4 max-w-md mx-auto">
              {therapistBenefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-foreground">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 6. TRUST & SAFETY ── */}
        <section className="py-16 md:py-20 px-4 bg-muted/40">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Designed with clinical responsibility in mind
            </h2>
            <ul className="mt-10 space-y-4 text-left max-w-md mx-auto">
              {trustPoints.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-foreground">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 7. SOCIAL PROOF ── */}
        <section className="py-16 md:py-20 px-4">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-12">
              Early therapist feedback
            </h2>
            <div className="space-y-6">
              {quotes.map((q) => (
                <blockquote
                  key={q.text}
                  className="border-l-2 border-primary/40 pl-5 py-1"
                >
                  <p className="text-foreground italic mb-2">"{q.text}"</p>
                  <cite className="text-sm text-muted-foreground not-italic">— {q.attr}</cite>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* ── 8. MAIN CTA ── */}
        <section className="py-16 md:py-20 px-4 bg-muted/40">
          <div className="max-w-xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Make therapy more effective between sessions.
            </h2>
            <p className="text-muted-foreground mb-10">
              Theralink is built to help therapists extend their impact beyond the therapy room.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
              <Button variant="hero" size="xl" asChild>
                <Link to="/questionnaire">Get started with Theralink</Link>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <Link to="/become-therapist">Explore therapist tools</Link>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">For therapists supporting real change.</p>
          </div>
        </section>

        {/* ── 9. FOUNDER ── */}
        <section className="py-16 md:py-20 px-4">
          <div className="max-w-xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6">
              Why I built Theralink
            </h2>
            <p className="text-foreground leading-relaxed mb-6">
              I built Theralink after seeing how much therapeutic work happens outside the therapy
              room. My goal is simple: help therapists support clients between sessions without
              increasing workload.
            </p>
            <p className="text-muted-foreground italic">— Sam Tife, Founder</p>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
