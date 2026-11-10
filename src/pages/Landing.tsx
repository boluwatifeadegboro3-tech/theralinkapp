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
import { OrganisationsBand } from '@/components/landing/editorial/OrganisationsBand';
import { WhatItIs } from '@/components/landing/editorial/client/WhatItIs';
import { HowItWorksClient } from '@/components/landing/editorial/client/HowItWorksClient';
import { PrivacySection } from '@/components/landing/editorial/client/PrivacySection';

import { FinalCtaClient } from '@/components/landing/editorial/client/FinalCtaClient';
import { useTranslation } from 'react-i18next';
import { lazyWithRetry } from '@/lib/lazyWithRetry';
import { ScrollFade } from '@/components/landing/ScrollFade';
import { GsapReveal } from '@/components/landing/GsapReveal';
import { tapStyle, tapScaleClass } from '@/components/landing/microInteractions';
import { HeroPreviewCards } from '@/components/landing/editorial/HeroPreviewCards';
import { AddToHomeBanner } from '@/components/pwa/AddToHomeBanner';

const Footer = lazyWithRetry(() => import('@/components/Footer').then(m => ({ default: m.Footer })));
const LandingFAQ = lazyWithRetry(() => import('@/components/landing/LandingFAQ').then(m => ({ default: m.LandingFAQ })));

const REFERRAL_CODE_KEY = 'theralink_referral_code';

type Audience = 'therapist' | 'client';

function ClientView() {
  const { t } = useTranslation('landing');
  return (
    <>
      <GsapReveal staggerSelector=".grid > *">
        <div id="features" style={{ scrollMarginTop: '5rem' }}>
          <WhatItIs />
        </div>
      </GsapReveal>
      <GsapReveal staggerSelector=".grid > *"><HowItWorksClient /></GsapReveal>
      <GsapReveal staggerSelector=".grid > *"><PrivacySection /></GsapReveal>
      <GsapReveal>
      <QuoteBand
        text={t(
          'quoteBandClient.text',
          '“Somewhere to put it down. even when no one’s there to listen yet.”',
        )}
        attribution={t('quoteBandClient.attr', 'What clients tell us')}
      />
      </GsapReveal>

      <ScrollFade>
        <section id="faq" style={{ background: 'var(--ll-cream)', scrollMarginTop: '5rem' }}>
          <LazySection minHeight={400}>
            <Suspense fallback={<div className="h-96" aria-hidden="true" />}>
              <LandingFAQ audience="client" />
            </Suspense>
          </LazySection>
        </section>
      </ScrollFade>

      <GsapReveal><FinalCtaClient /></GsapReveal>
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
        className="landing-nav sticky left-0 right-0 z-50 px-6 md:px-12 flex items-center justify-between backdrop-blur-md"
        style={{
          top: 0,
          height: 'calc(4rem + env(safe-area-inset-top))',
          paddingTop: 'env(safe-area-inset-top)',
          background: 'color-mix(in srgb, var(--ll-cream) 88%, transparent)',
          borderBottom: '1px solid var(--ll-border)',
        }}
      >

        <Link to="/" className="font-display text-[22px] font-semibold tracking-tight" style={{ color: 'var(--ll-ink)' }}>
          Thera<span style={{ color: 'var(--ll-sage)' }}>link</span>
        </Link>
        <div className="hidden md:flex items-center gap-9">
          <a href="#how-it-works" className={`text-[14px] transition-colors hover:opacity-100 ${tapScaleClass}`} style={{ color: 'var(--ll-ink-light)', ...tapStyle }}>
            {t('nav.howItWorks')}
          </a>
          <a href="#features" className={`text-[14px] transition-colors hover:opacity-100 ${tapScaleClass}`} style={{ color: 'var(--ll-ink-light)', ...tapStyle }}>
            {t('nav.features')}
          </a>
          <a href="#faq" className={`text-[14px] transition-colors hover:opacity-100 ${tapScaleClass}`} style={{ color: 'var(--ll-ink-light)', ...tapStyle }}>
            {t('nav.faq')}
          </a>
          <LanguageSelector className="h-9 w-9" />
          <Link
            to="/auth"
            className={`inline-flex items-center justify-center h-9 px-4 rounded-full text-[14px] font-medium border transition-colors whitespace-nowrap ${tapScaleClass}`}
            style={{ color: 'var(--ll-ink-light)', borderColor: 'var(--ll-border)', ...tapStyle }}
          >
            {t('nav.signIn')}
          </Link>
          <Link
            to="/auth?mode=signup"
            className={`inline-flex items-center justify-center h-9 px-5 rounded-full text-[14px] font-medium transition-colors whitespace-nowrap ${tapScaleClass}`}
            style={{ background: 'hsl(var(--forest))', color: 'hsl(var(--forest-foreground))', ...tapStyle }}
          >
            {t('nav.signUp')}
          </Link>
        </div>
        <div className="md:hidden flex items-center gap-1.5">
          <LanguageSelector className="h-8 w-8" />
          <Link
            to="/auth"
            className={`inline-flex items-center justify-center h-8 px-3 rounded-full text-[13px] font-medium border whitespace-nowrap ${tapScaleClass}`}
            style={{ color: 'var(--ll-ink-light)', borderColor: 'var(--ll-border)', ...tapStyle }}
          >
            {t('nav.signIn')}
          </Link>
          <Link
            to="/auth?mode=signup"
            className={`inline-flex items-center justify-center h-8 px-3.5 rounded-full text-[13px] font-medium whitespace-nowrap ${tapScaleClass}`}
            style={{ background: 'hsl(var(--forest))', color: 'hsl(var(--forest-foreground))', ...tapStyle }}
          >
            {t('nav.signUp')}
          </Link>
        </div>

      </nav>

      <AddToHomeBanner />

      <main className="flex-1">
        <ScrollFade>
          <EditorialHero audience={audience} onAudienceChange={setAudience} />
        </ScrollFade>

        {/* Phone: the product preview gets a screen of its own */}
        <ScrollFade className="lg:hidden min-h-[80dvh] flex items-center justify-center px-6 py-12">
          <HeroPreviewCards variant="stacked" audience={audience} />
        </ScrollFade>

        {audience === 'therapist' ? (
          <>
            <GsapReveal staggerSelector=".grid > *"><FeaturesGrid /></GsapReveal>
            <ScrollFade><ExistingClientsSection /></ScrollFade>
            <ScrollFade><DiscoverabilitySection /></ScrollFade>
            <ScrollFade><TherapistHowItWorks /></ScrollFade>
            <ScrollFade><InternationalBand /></ScrollFade>
            <GsapReveal staggerSelector=".grid > *"><TrustGovernanceSection /></GsapReveal>
            <GsapReveal staggerSelector=".grid > *"><OrganisationsBand /></GsapReveal>

            <section id="faq" style={{ background: 'var(--ll-cream)', scrollMarginTop: '5rem' }}>
              <LazySection minHeight={400}>
                <Suspense fallback={<div className="h-96" aria-hidden="true" />}>
                  <LandingFAQ audience="therapist" />
                </Suspense>
              </LazySection>
            </section>

            <GsapReveal><FinalCtaDark /></GsapReveal>
          </>

        ) : (
          <>
            <ClientView />
            <GsapReveal staggerSelector=".grid > *"><OrganisationsBand /></GsapReveal>
          </>
        )}
      </main>

      <LazySection minHeight={240} rootMargin="400px 0px">
        <Footer />
      </LazySection>
    </div>
  );
}
