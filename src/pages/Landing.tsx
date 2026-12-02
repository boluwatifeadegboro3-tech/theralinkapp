import { useState, useEffect, Suspense } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { LazySection } from '@/components/LazySection';
import { ConceptHero } from '@/components/landing/concept/ConceptHero';
import { ConceptFeatures } from '@/components/landing/concept/ConceptFeatures';
import { PhotoShowcase } from '@/components/landing/concept/PhotoShowcase';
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
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { lazyWithRetry } from '@/lib/lazyWithRetry';
import { ScrollFade } from '@/components/landing/ScrollFade';
import { GsapReveal } from '@/components/landing/GsapReveal';
import { tapStyle, tapScaleClass } from '@/components/landing/microInteractions';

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
      {/* A statement of purpose, not a testimonial: there are no client
          quotes to show yet, so this is attributed to Theralink itself. */}
      <QuoteBand
        text={t(
          'quoteBandClient.text',
          '“Somewhere to put it down, even when no one’s there to listen yet.”',
        )}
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
        className="landing-nav sticky left-0 right-0 z-50 gap-3 px-4 sm:px-6 md:px-12 flex items-center justify-between backdrop-blur-md"
        style={{
          top: 0,
          height: 'calc(4rem + env(safe-area-inset-top))',
          paddingTop: 'env(safe-area-inset-top)',
          background: 'color-mix(in srgb, var(--ll-cream) 88%, transparent)',
          borderBottom: '1px solid var(--ll-border)',
        }}
      >

        <Link to="/" className="flex shrink-0 items-center gap-2 font-display text-[21px] md:text-[24px] tracking-tight" style={{ color: 'hsl(var(--forest))' }}>
          <TheralinkLogo size="sm" className="h-7 md:h-8" />
          Theralink
        </Link>
        <div className="hidden lg:flex items-center gap-8">
          {[
            { to: '/become-therapist', label: t('concept.navProviders', 'For providers') },
            { to: '/organisations', label: t('concept.navOrganisations', 'For organisations') },
            { to: '/clinical-evidence', label: t('concept.navResources', 'Resources') },
            { to: '/become-therapist#pricing', label: t('concept.navPricing', 'Pricing') },
          ].map((item) => (
            <Link key={item.label} to={item.to} className={`text-[14px] transition-colors hover:text-foreground ${tapScaleClass}`} style={{ color: 'var(--ll-ink-light)', ...tapStyle }}>
              {item.label}
            </Link>
          ))}
        </div>
        <div className="hidden md:flex items-center gap-3">
          <LanguageSelector className="h-9 w-9" />
          <Link
            to="/auth"
            className={`inline-flex items-center justify-center h-10 px-4 rounded-full text-[14px] font-medium transition-colors whitespace-nowrap ${tapScaleClass}`}
            style={{ color: 'var(--ll-ink)', ...tapStyle }}
          >
            {t('nav.signIn')}
          </Link>
          <Link
            to={audience === 'therapist' ? '/auth?mode=signup' : '/onboarding'}
            onClick={() => { try { localStorage.setItem('theralink_role_intent', audience); } catch { /* optional */ } }}
            className={`inline-flex items-center justify-center h-10 px-6 rounded-full text-[14px] font-medium transition-colors whitespace-nowrap ${tapScaleClass}`}
            style={{ background: 'hsl(var(--forest))', color: 'hsl(var(--forest-foreground))', ...tapStyle }}
          >
            {t('concept.getStarted', 'Get started')}
          </Link>
        </div>
        <div className="md:hidden flex items-center gap-2">
          <LanguageSelector className="h-9 w-9" />
          <Link
            to="/auth"
            className={`inline-flex items-center justify-center h-9 px-3.5 rounded-full text-[13px] font-medium border whitespace-nowrap ${tapScaleClass}`}
            style={{ color: 'var(--ll-ink-light)', borderColor: 'var(--ll-border)', ...tapStyle }}
          >
            {t('nav.signIn')}
          </Link>
          <Link
            to={audience === 'therapist' ? '/auth?mode=signup' : '/onboarding'}
            onClick={() => { try { localStorage.setItem('theralink_role_intent', audience); } catch { /* optional */ } }}
            className={`inline-flex items-center justify-center h-9 px-4 rounded-full text-[13px] font-medium whitespace-nowrap ${tapScaleClass}`}
            style={{ background: 'hsl(var(--forest))', color: 'hsl(var(--forest-foreground))', ...tapStyle }}
          >
            {t('nav.signUp')}
          </Link>
        </div>

      </nav>


      <main className="flex-1">
        <ConceptHero audience={audience} onAudienceChange={setAudience} />
        <ConceptFeatures audience={audience} />
        <PhotoShowcase audience={audience} />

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
