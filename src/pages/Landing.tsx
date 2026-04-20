import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { CheckCircle2, Shield, Brain, HeartHandshake, BookOpen, Calendar, Users, ClipboardList, TrendingUp, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import therapistWorkspaceHero from '@/assets/therapist-workspace-hero.webp';
import { Button } from '@/components/ui/button';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { cn } from '@/lib/utils';
import { useFadeInOnScroll } from '@/hooks/useFadeInOnScroll';
import { useScrollProgress } from '@/hooks/useScrollProgress';

// Lazy below-the-fold / non-critical chunks to keep landing JS minimal
const Footer = lazy(() => import('@/components/Footer').then(m => ({ default: m.Footer })));
const LanguageSelector = lazy(() => import('@/components/LanguageSelector').then(m => ({ default: m.LanguageSelector })));

const REFERRAL_CODE_KEY = 'theralink_referral_code';

type Audience = 'therapist' | 'client';

// ── Therapist content ──────────────────────────────────────────────────────

const therapistProblemPoints = [
  'Clients struggle with emotional regulation between appointments',
  'Important session insights are forgotten by the next visit',
  'Homework and reflections aren\'t always followed through',
  'Sessions start without context, reducing depth of work',
  'Therapists lack visibility into how clients are doing between sessions',
];

const therapistSolutionBlocks = [
  {
    icon: Brain,
    title: 'Client insight tools',
    description: 'See engagement patterns and reflections to better understand your clients\' progress between sessions.',
  },
  {
    icon: HeartHandshake,
    title: 'Between-session support',
    description: 'Clients access structured tools to manage difficult moments — without needing to contact you directly.',
  },
  {
    icon: Calendar,
    title: 'Better prepared sessions',
    description: 'Clients arrive more aware and engaged, allowing you to go deeper from the very first minute.',
  },
];

const therapistSteps = [
  { n: '1', title: 'Invite your clients', description: 'Choose suitable clients who would benefit from between-session support.' },
  { n: '2', title: 'Clients engage between sessions', description: 'Clients use emotional regulation tools and guided reflections at their own pace.' },
  { n: '3', title: 'Prepare more effectively', description: 'Review simple insights before each session so you arrive with context.' },
];

const therapistBenefits = [
  'Improve client engagement between sessions',
  'Support emotional regulation without extra workload',
  'Reduce session catch-up time',
  'Strengthen therapy continuity',
  'Support therapeutic progress outside the room',
];

// ── Client content ────────────────────────────────────────────────────────

const clientProblemPoints = [
  'Difficult emotions can hit between sessions with no structured support',
  'Important realisations from therapy get forgotten before the next visit',
  'It can be hard to stay motivated between appointments',
  'Sessions feel rushed just catching up on the week',
  'Feeling disconnected from your therapeutic work',
];

const clientSolutionBlocks = [
  {
    icon: Brain,
    title: 'Emotional regulation tools',
    description: 'Structured exercises to help you manage difficult moments as they happen, not just in the therapy room.',
  },
  {
    icon: BookOpen,
    title: 'Reflection space',
    description: 'Capture thoughts and feelings before they fade — so nothing important gets lost between sessions.',
  },
  {
    icon: Calendar,
    title: 'Arrive prepared',
    description: 'Come to each session with more clarity and context, so you and your therapist can go deeper.',
  },
];

const clientSteps = [
  { n: '1', title: 'Join via your therapist', description: 'Your therapist invites you to Theralink as part of your ongoing support.' },
  { n: '2', title: 'Use tools between sessions', description: 'Access regulation exercises and guided reflections whenever you need them.' },
  { n: '3', title: 'Reflect and prepare', description: 'Capture insights and arrive at your next session ready to go deeper.' },
];

const clientBenefits = [
  'Support when difficult emotions arise between sessions',
  'A space to capture thoughts before they fade',
  'Feel more prepared and less rushed in sessions',
  'Stay connected to your therapeutic work',
  'Tools designed around your therapy journey, not instead of it',
];

// ── Shared content ────────────────────────────────────────────────────────

const trustPoints = [
  'Clients control what they share',
  'No therapy session recordings',
  'Not a replacement for therapy',
  'Privacy-focused design',
  'GDPR aware development',
];

const quotes = [
  { text: 'This could really help clients stay engaged between sessions.', attr: 'Therapist, Early Feedback' },
  { text: 'I like the idea of improving between-session support.', attr: 'Therapist, Early Feedback' },
  { text: 'Interesting concept for emotional regulation work.', attr: 'Therapist, Early Feedback' },
];

// ── Sub-components ────────────────────────────────────────────────────────

function AudienceToggle({ audience, onChange }: { audience: Audience; onChange: (a: Audience) => void }) {
  return (
    <div className="flex items-center justify-center gap-1.5 p-1.5 rounded-full bg-muted/60 border border-border/50 w-fit mx-auto backdrop-blur-sm">
      <button
        onClick={() => onChange('therapist')}
        className={cn(
          'px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300',
          audience === 'therapist'
            ? 'bg-primary text-primary-foreground shadow-md'
            : 'text-muted-foreground hover:text-foreground hover:bg-background/50',
        )}
      >
        I'm a Therapist
      </button>
      <button
        onClick={() => onChange('client')}
        className={cn(
          'px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300',
          audience === 'client'
            ? 'bg-primary text-primary-foreground shadow-md'
            : 'text-muted-foreground hover:text-foreground hover:bg-background/50',
        )}
      >
        I'm a Client
      </button>
    </div>
  );
}

function ProblemSection({ title, subtitle, points, closing }: {
  title: string; subtitle: string; points: string[]; closing: string;
}) {
  const fadeRef = useFadeInOnScroll<HTMLElement>();
  return (
    <section ref={fadeRef} className="fade-section py-20 md:py-28 px-4 bg-muted/25">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-3 text-center leading-snug">{title}</h2>
        <p className="text-muted-foreground text-center mb-12 text-lg">{subtitle}</p>
        <ul className="space-y-5 mb-12">
          {points.map((p) => (
            <li key={p} className="flex items-start gap-4">
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="h-4 w-4 text-primary" />
              </div>
              <span className="text-foreground leading-relaxed">{p}</span>
            </li>
          ))}
        </ul>
        <p className="text-center text-foreground font-medium text-lg">{closing}</p>
      </div>
    </section>
  );
}

function SolutionSection({ title, blocks }: {
  title: string;
  blocks: { icon: React.ElementType; title: string; description: string }[];
}) {
  const fadeRef = useFadeInOnScroll<HTMLElement>();
  return (
    <section ref={fadeRef} className="fade-section py-20 md:py-28 px-4">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-semibold text-foreground text-center mb-14 leading-snug">{title}</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {blocks.map((block, i) => (
            <div
              key={block.title}
              className={cn(
                'flex flex-col gap-4 rounded-2xl border border-border/50 bg-card p-5 md:p-7 transition-all duration-300 hover:shadow-lg hover:-translate-y-1',
                `stagger-${i + 1}`
              )}
            >
              <div className="w-12 h-12 rounded-xl bg-primary/8 flex items-center justify-center">
                <block.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground text-lg">{block.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{block.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection({ title, steps }: {
  title: string;
  steps: { n: string; title: string; description: string }[];
}) {
  const fadeRef = useFadeInOnScroll<HTMLElement>();
  return (
    <section ref={fadeRef} id="how-it-works" className="fade-section py-20 md:py-28 px-4 bg-muted/25">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-semibold text-foreground text-center mb-14 leading-snug">{title}</h2>
        <div className="relative">
          {/* Connecting vertical line */}
          <div className="absolute left-6 top-6 bottom-6 w-px bg-gradient-to-b from-primary/30 via-primary/15 to-transparent" />
          <div className="space-y-16">
            {steps.map((step, i) => (
              <div key={step.n} className={cn("flex items-start gap-6 relative", `stagger-${i + 1}`)}>
                <div className="w-12 h-12 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center shrink-0 relative z-10">
                  <span className="text-sm font-bold text-primary">{step.n}</span>
                </div>
                <div className="pt-2">
                  <h3 className="font-semibold text-foreground mb-1.5 text-lg">{step.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function BenefitsSection({ title, subtitle, benefits }: {
  title: string; subtitle: string; benefits: string[];
}) {
  const fadeRef = useFadeInOnScroll<HTMLElement>();
  return (
    <section ref={fadeRef} className="fade-section py-20 md:py-28 px-4">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-semibold text-foreground text-center mb-3 leading-snug">{title}</h2>
        <p className="text-muted-foreground text-center mb-12 text-lg">{subtitle}</p>
        <ul className="space-y-5 max-w-lg mx-auto">
          {benefits.map((b, i) => (
            <li key={b} className={cn("flex items-start gap-4", `stagger-${i + 1}`)}>
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="h-4 w-4 text-primary" />
              </div>
              <span className="text-foreground leading-relaxed">{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function FadeSection({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  const fadeRef = useFadeInOnScroll<HTMLElement>();
  return (
    <section ref={fadeRef} id={id} className={cn('fade-section', className)}>
      {children}
    </section>
  );
}

function TestimonialCarousel({ quotes }: { quotes: { text: string; attr: string }[] }) {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % quotes.length);
    }, 5000);
    return () => clearInterval(timerRef.current);
  }, [quotes.length]);

  const go = (dir: -1 | 1) => {
    clearInterval(timerRef.current);
    setCurrent((c) => (c + dir + quotes.length) % quotes.length);
  };

  return (
    <div className="relative max-w-xl mx-auto">
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {quotes.map((q) => (
            <blockquote
              key={q.text}
              className="min-w-full px-3"
            >
              <div className="rounded-2xl bg-card border border-border/50 p-8 shadow-sm">
                <p className="text-foreground italic mb-4 text-lg leading-relaxed">"{q.text}"</p>
                <cite className="text-sm text-muted-foreground not-italic font-medium">— {q.attr}</cite>
              </div>
            </blockquote>
          ))}
        </div>
      </div>
      {/* Nav arrows */}
      <button
        onClick={() => go(-1)}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-5 w-9 h-9 rounded-full bg-card border border-border/50 flex items-center justify-center hover:bg-accent transition-all shadow-sm"
        aria-label="Previous quote"
      >
        <ChevronLeft className="h-4 w-4 text-muted-foreground" />
      </button>
      <button
        onClick={() => go(1)}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-5 w-9 h-9 rounded-full bg-card border border-border/50 flex items-center justify-center hover:bg-accent transition-all shadow-sm"
        aria-label="Next quote"
      >
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </button>
      {/* Dot indicators */}
      <div className="flex items-center justify-center gap-2.5 mt-8">
        {quotes.map((_, i) => (
          <button
            key={i}
            onClick={() => { clearInterval(timerRef.current); setCurrent(i); }}
            className={cn(
              'h-2 rounded-full transition-all duration-300',
              i === current ? 'bg-primary w-7' : 'bg-border w-2 hover:bg-muted-foreground/40'
            )}
            aria-label={`Go to quote ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────

export default function Landing() {
  usePageMeta(PAGE_META.landing);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [audience, setAudience] = useState<Audience>('therapist');
  const scrollProgress = useScrollProgress();

  // Defer analytics to idle so it never blocks LCP
  useEffect(() => {
    const w = window as any;
    const fire = () => {
      import('@/hooks/useAnalytics').then(({ trackEvent }) => {
        trackEvent({ eventName: 'page_view', eventData: { page_name: 'landing' } });
      }).catch(() => {});
    };
    if (typeof w.requestIdleCallback === 'function') {
      const h = w.requestIdleCallback(fire, { timeout: 4000 });
      return () => w.cancelIdleCallback?.(h);
    }
    const t = setTimeout(fire, 2000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const refCode = searchParams.get('ref');
    if (refCode && refCode.length >= 6) {
      localStorage.setItem(REFERRAL_CODE_KEY, refCode.toUpperCase());
    }
  }, [searchParams]);

  useEffect(() => {
    if (!loading && user) navigate('/dashboard');
  }, [user, loading, navigate]);

  if (loading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Header ── */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <TheralinkLogo size="sm" />
            <span className="font-semibold text-sm text-foreground tracking-wide">THERALINK</span>
          </div>
          <div className="flex items-center gap-3">
            <Suspense fallback={<div className="w-9 h-9" aria-hidden="true" />}>
              <LanguageSelector />
            </Suspense>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground" asChild>
              <Link to="/auth">Sign in</Link>
            </Button>
          </div>
        </div>
        {/* Scroll progress bar */}
        <div
          className="scroll-progress-bar bg-primary/80"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </header>

      <main className="flex-1">

        {/* ── HERO ── */}
        <section className="py-24 md:py-32 px-4 relative overflow-hidden">
          {/* Hero background image */}
          <div className="absolute inset-0">
            <img
              src={therapistWorkspaceHero}
              alt=""
              role="presentation"
              className="w-full h-full object-cover"
              width={1920}
              height={1080}
              fetchPriority="high"
              decoding="async"
            />
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
          </div>
          <div className="absolute inset-0 opacity-[0.06]" style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--primary)) 1px, transparent 0)',
            backgroundSize: '32px 32px'
          }} />

          <div className="max-w-2xl mx-auto text-center relative z-10">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-background border border-border mb-8">
              <TheralinkLogo size="sm" />
              <span className="text-sm font-semibold text-primary uppercase tracking-widest">THERALINK</span>
            </div>

            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-foreground leading-[1.15] mb-6 text-balance">
              The operating system for modern mental healthcare
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-12 max-w-xl mx-auto leading-relaxed font-light text-balance">
              {audience === 'client'
                ? 'Stay supported between sessions, track how you feel, reflect, and stay connected to your care.'
                : 'The system behind your therapy practice.'}
            </p>

            {/* Audience toggle */}
            <div className="mb-10">
              <p className="text-sm text-muted-foreground/70 mb-3 font-medium">Who are you?</p>
              <AudienceToggle audience={audience} onChange={setAudience} />
            </div>

            {/* CTAs */}
            {audience === 'therapist' && (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
                <Button variant="hero" size="xl" className="hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 rounded-xl" asChild>
                  <Link to="/questionnaire">Start using Theralink</Link>
                </Button>
                <Button variant="outline" size="xl" className="rounded-xl border-border/60" asChild>
                  <a href="#how-it-works">See how it works</a>
                </Button>
              </div>
            )}
            {audience === 'client' && (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
                <Button variant="hero" size="xl" className="hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 rounded-xl" asChild>
                  <Link to="/questionnaire">Get started with Theralink</Link>
                </Button>
                <Button variant="outline" size="xl" className="rounded-xl border-border/60" asChild>
                  <a href="#how-it-works">See how it works</a>
                </Button>
              </div>
            )}

            <p className="text-sm text-muted-foreground/60">Built with therapist feedback.</p>
          </div>
        </section>

        {/* ── AUDIENCE-SPECIFIC SECTIONS ── */}
        {audience === 'therapist' && (
          <>
            {/* ── BENEFIT BLOCKS (therapist only) ── */}
            <FadeSection className="w-full max-w-5xl mx-auto px-4 py-16 md:py-20">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { icon: ClipboardList, title: 'Reduce admin load', desc: 'Spend less time on notes and organisation.' },
                  { icon: HeartHandshake, title: 'Support clients between sessions', desc: 'Track mood, reflections, and progress easily.' },
                  { icon: TrendingUp, title: 'Grow your practice', desc: 'Get discovered and manage your caseload in one place.' },
                ].map(({ icon: Icon, title, desc }, i) => (
                  <div key={title} className={cn(
                    "rounded-2xl border border-border/50 bg-card p-7 text-center transition-all duration-300 hover:shadow-lg hover:-translate-y-1",
                    `stagger-${i + 1}`
                  )}>
                    <div className="w-14 h-14 rounded-xl bg-primary/8 flex items-center justify-center mx-auto mb-5">
                      <Icon className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
              <p className="text-center text-sm text-muted-foreground/70 mt-10">
                Built for private therapists, student therapists, and growing practices.
              </p>
            </FadeSection>

            <ProblemSection
              title="Between sessions, clients struggle without support."
              subtitle="Most therapeutic challenges happen outside the therapy room:"
              points={therapistProblemPoints}
              closing="Theralink helps you bridge this gap."
            />
            <SolutionSection
              title="Built to extend your clinical reach"
              blocks={therapistSolutionBlocks}
            />
            <HowItWorksSection
              title="How therapists use Theralink"
              steps={therapistSteps}
            />
            <BenefitsSection
              title="Built to support your clinical work"
              subtitle="Theralink helps therapists:"
              benefits={therapistBenefits}
            />

            <FadeSection className="py-20 md:py-28 px-4 bg-muted/25">
              <div className="max-w-2xl mx-auto text-center">
                <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-4 leading-snug">
                  Make therapy more effective between sessions.
                </h2>
                <p className="text-muted-foreground mb-12 text-lg leading-relaxed">
                  Theralink is built to help therapists extend their impact beyond the therapy room.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
                  <Button variant="hero" size="xl" className="hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 rounded-xl" asChild>
                    <Link to="/questionnaire">Start using Theralink</Link>
                  </Button>
                  <Button variant="outline" size="xl" className="rounded-xl border-border/60" asChild>
                    <Link to="/become-therapist">Explore therapist tools</Link>
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground/60">For therapists supporting real change.</p>
              </div>
            </FadeSection>
          </>
        )}

        {audience === 'client' && (
          <>
            <ProblemSection
              title="Therapy once a week isn't always enough."
              subtitle="Most of life — and the emotions it brings — happens between sessions:"
              points={clientProblemPoints}
              closing="Theralink supports you in the space between."
            />
            <SolutionSection
              title="Support designed around your therapy journey"
              blocks={clientSolutionBlocks}
            />
            <HowItWorksSection
              title="How clients use Theralink"
              steps={clientSteps}
            />
            <BenefitsSection
              title="Theralink supports you between sessions"
              subtitle="Designed to complement your therapy, not replace it:"
              benefits={clientBenefits}
            />

            <FadeSection className="py-20 md:py-28 px-4 bg-muted/25">
              <div className="max-w-2xl mx-auto text-center">
                <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-4 leading-snug">
                  Stay connected to your therapeutic work.
                </h2>
                <p className="text-muted-foreground mb-12 text-lg leading-relaxed">
                  Theralink is designed to support you in the moments between — with tools that are calm, structured, and built around therapy.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
                  <Button variant="hero" size="xl" className="hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 rounded-xl" asChild>
                    <Link to="/questionnaire">Get started with Theralink</Link>
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground/60">A complement to therapy, not a replacement for it.</p>
              </div>
            </FadeSection>
          </>
        )}

        {/* ── TRUST & SAFETY (always shown) ── */}
        <FadeSection className="py-20 md:py-28 px-4 bg-muted/25">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-4 leading-snug">
              Designed with clinical responsibility in mind
            </h2>
            <ul className="mt-12 space-y-4 text-left max-w-md mx-auto">
              {trustPoints.map((point) => (
                <li key={point} className="flex items-start gap-4 rounded-xl p-3 -m-3 transition-all hover:bg-accent/40">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Shield className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <span className="text-foreground leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </FadeSection>

        {/* ── SOCIAL PROOF — Carousel (always shown) ── */}
        <FadeSection className="py-20 md:py-28 px-4">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-semibold text-foreground text-center mb-14 leading-snug">
              Early therapist feedback
            </h2>
            <TestimonialCarousel quotes={quotes} />
          </div>
        </FadeSection>

        {/* ── FOUNDER (always shown) ── */}
        <FadeSection className="py-20 md:py-28 px-4">
          <div className="max-w-xl mx-auto">
            <div className="rounded-2xl bg-muted/30 border border-border/50 p-8 md:p-10">
              <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-6 leading-snug">
                Why I built Theralink
              </h2>
              <p className="text-foreground/80 leading-relaxed mb-6 text-lg">
                I built Theralink after seeing how much therapeutic work happens outside the therapy
                room. My goal is simple: help therapists support clients between sessions without
                increasing workload.
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-bold text-primary">ST</span>
                </div>
                <div>
                  <p className="text-foreground font-medium text-sm">Sam Tife</p>
                  <p className="text-muted-foreground text-sm">Founder</p>
                </div>
              </div>
            </div>
          </div>
        </FadeSection>

      </main>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
