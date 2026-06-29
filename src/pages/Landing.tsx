import { SplashScreen } from '@/components/SplashScreen';
import { useState, useEffect, lazy, Suspense } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { LazySection } from '@/components/LazySection';
import { EditorialHero } from '@/components/landing/editorial/EditorialHero';

import { ProblemSection } from '@/components/landing/editorial/ProblemSection';
import { HowItWorksDual } from '@/components/landing/editorial/HowItWorksDual';
import { QuoteBand } from '@/components/landing/editorial/QuoteBand';
import { FeaturesGrid } from '@/components/landing/editorial/FeaturesGrid';
import { TestimonialsGrid } from '@/components/landing/editorial/TestimonialsGrid';
import { FinalCtaDark } from '@/components/landing/editorial/FinalCtaDark';
import { WhatItIs } from '@/components/landing/editorial/client/WhatItIs';
import { HowItWorksClient } from '@/components/landing/editorial/client/HowItWorksClient';
import { PrivacySection } from '@/components/landing/editorial/client/PrivacySection';
import { FeelingsPreview } from '@/components/landing/editorial/client/FeelingsPreview';
import { FinalCtaClient } from '@/components/landing/editorial/client/FinalCtaClient';
import { useTranslation } from 'react-i18next';

const Footer = lazy(() => import('@/components/Footer').then(m => ({ default: m.Footer })));
const LandingFAQ = lazy(() => import('@/components/landing/LandingFAQ').then(m => ({ default: m.LandingFAQ })));

const REFERRAL_CODE_KEY = 'theralink_referral_code';

type Audience = 'therapist' | 'client';

function ClientView() {
  const { t } = useTranslation('landing');
  return (
    <>
      <WhatItIs />
      <HowItWorksClient />
      <PrivacySection />
      <FeelingsPreview />
      <QuoteBand
        text={t(
          'quoteBandClient.text',
          '“Somewhere to put it down — even when no one’s there to listen yet.”',
        )}
        attribution={t('quoteBandClient.attr', 'What clients tell us')}
      />
      <FinalCtaClient />
    </>
  );
}

export default function Landing() {
  usePageMeta(PAGE_META.landing);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [audience, setAudience] = useState<Audience>('client');

  useEffect(() => {
    document.documentElement.dataset.publicLanding = 'true';
    return () => {
      delete document.documentElement.dataset.publicLanding;
    };
  }, []);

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
        <SplashScreen />
      </div>
    );
  }

  return (
    <div className="landing-theme min-h-screen flex flex-col">
      {/* ── Sticky Nav ── */}
      <nav
        className="fixed left-0 right-0 z-50 px-6 md:px-12 py-4 flex items-center justify-between backdrop-blur-md"
        style={{
          top: 'env(safe-area-inset-top)',
          background: 'rgba(247,244,239,0.92)',
          borderBottom: '1px solid var(--ll-border)',
        }}
      >
        <Link to="/" className="font-display text-[22px] font-semibold tracking-tight" style={{ color: 'var(--ll-ink)' }}>
          Thera<span style={{ color: 'var(--ll-sage)' }}>link</span>
        </Link>
        <div className="hidden md:flex items-center gap-9">
          <a href="#how-it-works" className="text-[14px] transition-colors hover:opacity-100" style={{ color: 'var(--ll-ink-light)' }}>
            How it works
          </a>
          <a href="#features" className="text-[14px] transition-colors hover:opacity-100" style={{ color: 'var(--ll-ink-light)' }}>
            Features
          </a>
          <a href="#faq" className="text-[14px] transition-colors hover:opacity-100" style={{ color: 'var(--ll-ink-light)' }}>
            FAQ
          </a>
          <Link to="/auth" className="text-[14px] transition-colors" style={{ color: 'var(--ll-ink-light)' }}>
            Sign in
          </Link>
        </div>
        <div className="md:hidden flex items-center gap-3">
          <Link to="/auth" className="text-[13px]" style={{ color: 'var(--ll-ink-light)' }}>
            Sign in
          </Link>
        </div>
      </nav>

      <main className="flex-1 pt-[calc(68px+env(safe-area-inset-top))]">
        <EditorialHero audience={audience} onAudienceChange={setAudience} />

        {audience === 'therapist' ? (
          <>
            <ProblemSection />
            <HowItWorksDual />
            <QuoteBand />
            <FeaturesGrid />
            <TestimonialsGrid />

            <section id="faq" style={{ background: 'var(--ll-cream)' }}>
              <LazySection minHeight={400}>
                <Suspense fallback={<div className="h-96" aria-hidden="true" />}>
                  <LandingFAQ />
                </Suspense>
              </LazySection>
            </section>

            <FinalCtaDark />
          </>
        ) : (
          <ClientView />
        )}
      </main>

      <LazySection minHeight={240} rootMargin="400px 0px">
        <Footer />
      </LazySection>
    </div>
  );
}
