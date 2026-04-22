import { useState, useEffect, lazy, Suspense } from 'react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import therapistWorkspaceHero from '@/assets/therapist-workspace-hero.webp';
import { Button } from '@/components/ui/button';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { cn } from '@/lib/utils';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { LazySection } from '@/components/LazySection';

// Lazy below-the-fold / non-critical chunks to keep landing JS minimal
const Footer = lazy(() => import('@/components/Footer').then(m => ({ default: m.Footer })));
const LanguageSelector = lazy(() => import('@/components/LanguageSelector').then(m => ({ default: m.LanguageSelector })));
const LandingSections = lazy(() => import('@/components/landing/LandingSections'));
const LandingFAQ = lazy(() => import('@/components/landing/LandingFAQ').then(m => ({ default: m.LandingFAQ })));
import { EmailCaptureForm } from '@/components/landing/EmailCaptureForm';
import { SocialProofStrip } from '@/components/landing/SocialProofStrip';
import { MobileHeroVisual } from '@/components/landing/MobileHeroVisual';

const REFERRAL_CODE_KEY = 'theralink_referral_code';

type Audience = 'therapist' | 'client';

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

            {/* Mobile-only product visual */}
            <MobileHeroVisual />

            {/* CTAs — email capture for therapists, signup for clients */}
            {audience === 'therapist' && (
              <div className="flex flex-col items-center justify-center gap-4 mb-6">
                <EmailCaptureForm source="landing_hero" role="therapist" />
                <a
                  href="#how-it-works"
                  className="text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline transition-colors"
                >
                  See how it works →
                </a>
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

        {/* ── SOCIAL PROOF — under hero (therapist audience only) ── */}
        {audience === 'therapist' && <SocialProofStrip />}

        {/* ── BELOW-THE-FOLD: lazy-mounted via IntersectionObserver ── */}
        <LazySection minHeight={1200}>
          <LandingSections audience={audience} />
        </LazySection>

        {/* ── FAQ — therapist audience only, before footer ── */}
        {audience === 'therapist' && (
          <LazySection minHeight={400}>
            <Suspense fallback={<div className="h-96" aria-hidden="true" />}>
              <LandingFAQ />
            </Suspense>
          </LazySection>
        )}

      </main>

      <LazySection minHeight={240} rootMargin="400px 0px">
        <Footer />
      </LazySection>
    </div>
  );
}
