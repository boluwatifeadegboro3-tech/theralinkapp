import { useState, useEffect, Suspense } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { LazySection } from '@/components/LazySection';
import { EditorialHero } from '@/components/landing/editorial/EditorialHero';
import { LanguageSelector } from '@/components/LanguageSelector';

import { QuoteBand } from '@/components/landing/editorial/QuoteBand';
import { FeaturesGrid } from '@/components/landing/editorial/FeaturesGrid';
import {
  ExistingClientsSection,
  DiscoverabilitySection,
  TherapistHowItWorks,
  InternationalBand,
} from '@/components/landing/editorial/TherapistSections';
import { TrustGovernanceSection } from '@/components/landing/editorial/TrustGovernanceSection';

import { FinalCtaDark } from '@/components/landing/editorial/FinalCtaDark';
import { WhatItIs } from '@/components/landing/editorial/client/WhatItIs';
import { HowItWorksClient } from '@/components/landing/editorial/client/HowItWorksClient';
import { PrivacySection } from '@/components/landing/editorial/client/PrivacySection';

import { FinalCtaClient } from '@/components/landing/editorial/client/FinalCtaClient';
import { useTranslation } from 'react-i18next';
import { lazyWithRetry } from '@/lib/lazyWithRetry';
import { AddToHomeBanner } from '@/components/pwa/AddToHomeBanner';

const Footer = lazyWithRetry(() => import('@/components/Footer').then(m => ({ default: m.Footer })));
const LandingFAQ = lazyWithRetry(() => import('@/components/landing/LandingFAQ').then(m => ({ default: m.LandingFAQ })));

const REFERRAL_CODE_KEY = 'theralink_referral_code';

type Audience = 'therapist' | 'client';

function ClientView() {
  const { t } = useTranslation('landing');
  return (
    <>
      <div id="features" style={{ scrollMarginTop: '4rem' }}>
        <WhatItIs />
      </div>
      <HowItWorksClient />
      <PrivacySection />
      
      <QuoteBand
        text={t(
          'quoteBandClient.text',
          '“Somewhere to put it down. even when no one’s there to listen yet.”',
        )}
        attribution={t('quoteBandClient.attr', 'What clients tell us')}
      />

      <section id="faq" style={{ background: 'var(--ll-cream)', scrollMarginTop: '4rem' }}>
        <LazySection minHeight={400}>
          <Suspense fallback={<div className="h-96" aria-hidden="true" />}>
            <LandingFAQ />
          </Suspense>
        </LazySection>
      </section>

      <FinalCtaClient />
    </>
  );
}

export default function Landing() {
  usePageMeta(PAGE_META.landing);
  const { t } = useTranslation('landing');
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


  return (
    <div className="landing-theme min-h-screen flex flex-col">
      {/* ── Sticky Nav ── */}
      <nav
        className="landing-nav sticky left-0 right-0 z-50 h-16 px-6 md:px-12 flex items-center justify-between"
        style={{
          top: 0,
          background: 'var(--ll-cream)',
          borderBottom: '1px solid var(--ll-border)',
        }}
      >

        <Link to="/" className="font-display text-[22px] font-semibold tracking-tight" style={{ color: 'var(--ll-ink)' }}>
          Thera<span style={{ color: 'var(--ll-sage)' }}>link</span>
        </Link>
        <div className="hidden md:flex items-center gap-9">
          <a href="#how-it-works" className="text-[14px] transition-colors hover:opacity-100" style={{ color: 'var(--ll-ink-light)' }}>
            {t('nav.howItWorks')}
          </a>
          <a href="#features" className="text-[14px] transition-colors hover:opacity-100" style={{ color: 'var(--ll-ink-light)' }}>
            {t('nav.features')}
          </a>
          <a href="#faq" className="text-[14px] transition-colors hover:opacity-100" style={{ color: 'var(--ll-ink-light)' }}>
            {t('nav.faq')}
          </a>
          <LanguageSelector className="h-9 w-9" />
          <Link
            to="/auth"
            className="inline-flex items-center justify-center h-9 px-4 rounded-full text-[14px] font-medium border transition-colors whitespace-nowrap"
            style={{ color: 'var(--ll-ink-light)', borderColor: 'var(--ll-border)' }}
          >
            {t('nav.signIn')}
          </Link>
          <Link
            to="/auth?mode=signup"
            className="inline-flex items-center justify-center h-9 px-5 rounded-full text-[14px] font-medium transition-colors whitespace-nowrap"
            style={{ background: 'var(--ll-sage)', color: 'var(--ll-cream)' }}
          >
            {t('nav.signUp')}
          </Link>
        </div>
        <div className="md:hidden flex items-center gap-1.5">
          <LanguageSelector className="h-8 w-8" />
          <Link
            to="/auth"
            className="inline-flex items-center justify-center h-8 px-3 rounded-full text-[13px] font-medium border whitespace-nowrap"
            style={{ color: 'var(--ll-ink-light)', borderColor: 'var(--ll-border)' }}
          >
            {t('nav.signIn')}
          </Link>
          <Link
            to="/auth?mode=signup"
            className="inline-flex items-center justify-center h-8 px-3.5 rounded-full text-[13px] font-medium whitespace-nowrap"
            style={{ background: 'var(--ll-sage)', color: 'var(--ll-cream)' }}
          >
            {t('nav.signUp')}
          </Link>
        </div>

      </nav>

      <AddToHomeBanner />

      <main className="flex-1">
        <EditorialHero audience={audience} onAudienceChange={setAudience} />

        {audience === 'therapist' ? (
          <>
            <FeaturesGrid />
            <ExistingClientsSection />
            <DiscoverabilitySection />
            <TherapistHowItWorks />
            <InternationalBand />
            <TrustGovernanceSection />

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
