import { useState, useEffect, Suspense } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { LazySection } from '@/components/LazySection';
import { LanguageSelector } from '@/components/LanguageSelector';
import { ClientLanding } from '@/components/landing/client/ClientLanding';
import { TherapistLanding } from '@/components/landing/therapist/TherapistLanding';



import { useTranslation } from 'react-i18next';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { lazyWithRetry } from '@/lib/lazyWithRetry';
import { tapStyle, tapScaleClass } from '@/components/landing/microInteractions';

const Footer = lazyWithRetry(() => import('@/components/Footer').then(m => ({ default: m.Footer })), { firstScreenTextOnly: true });
const LandingFAQ = lazyWithRetry(() => import('@/components/landing/LandingFAQ').then(m => ({ default: m.LandingFAQ })), { firstScreenTextOnly: true });

const REFERRAL_CODE_KEY = 'theralink_referral_code';

type Audience = 'therapist' | 'client';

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


  // On phones the top holds one action: Sign in while the big Start free button
  // is on screen, then Start free once it has scrolled away.
  const [pastFirstScreen, setPastFirstScreen] = useState(false);
  useEffect(() => {
    const read = () => setPastFirstScreen(window.scrollY > window.innerHeight * 0.8);
    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, []);

  // Longer languages need the room for that button on a phone, so the hearts stand in for the name.
  // Chinese, Japanese and Korean letters are about twice as wide.
  const lettersWide = (text: string) => text.replace(/[\u3040-\u9fff\uac00-\ud7af]/g, '00').length;
  const nameSteppingAside = pastFirstScreen ? lettersWide(t('clientLanding.startFree', 'Start free')) > 11 : lettersWide(t('nav.signIn')) > 14;

  // Links such as /#how-it-works arrive from other pages before this one has drawn.
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  return (
    <div className="landing-theme min-h-screen flex flex-col">
      {/* ── Sticky Nav ── */}
      <nav
        className="landing-nav sticky left-0 right-0 z-50 gap-3 px-4 sm:px-6 md:px-12 flex items-center justify-between backdrop-blur-md"
        style={{
          top: 0,
          height: 'calc(4rem + env(safe-area-inset-top))',
          paddingTop: 'env(safe-area-inset-top)',
          paddingBottom: 0,
          background: 'color-mix(in srgb, var(--ll-cream) 88%, transparent)',
          borderBottom: '1px solid var(--ll-border)',
        }}
      >

        <Link to="/" className="flex shrink-0 items-center gap-2 font-display text-[21px] md:text-[24px] tracking-tight" style={{ color: 'hsl(var(--forest))' }}>
          <TheralinkLogo size="sm" className="h-7 md:h-8" />
          <span className={nameSteppingAside ? 'sr-only sm:not-sr-only' : undefined}>Theralink</span>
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
          <LanguageSelector className="h-11 w-11" />
          {pastFirstScreen ? (
            <Link
              to={audience === 'therapist' ? '/auth?mode=signup' : '/onboarding'}
              onClick={() => { try { localStorage.setItem('theralink_role_intent', audience); } catch { /* optional */ } }}
              className={`inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full px-4 text-[14px] font-semibold ${tapScaleClass}`}
              style={{ background: 'hsl(var(--forest))', color: 'hsl(var(--forest-foreground))', ...tapStyle }}
            >
              {t('clientLanding.startFree', 'Start free')}
            </Link>
          ) : (
            <Link
              to="/auth"
              className={`inline-flex h-11 items-center justify-center whitespace-nowrap ps-2 text-[15.5px] font-semibold ${tapScaleClass}`}
              style={{ color: 'hsl(var(--forest))', ...tapStyle }}
            >
              {t('nav.signIn')}
            </Link>
          )}
        </div>

      </nav>


      <main className="flex-1">
        {audience === 'therapist' ? (
          <>
            <TherapistLanding
              onAudienceChange={setAudience}
              faq={
                <section id="faq" style={{ background: 'var(--ll-cream)', scrollMarginTop: '5rem' }}>
                  <LazySection minHeight={400}>
                    <Suspense fallback={<div className="h-96" aria-hidden="true" />}>
                      <LandingFAQ audience="therapist" />
                    </Suspense>
                  </LazySection>
                </section>
              }
            />
          </>

        ) : (
          <ClientLanding onAudienceChange={setAudience} />
        )}
      </main>

      <LazySection minHeight={240} rootMargin="400px 0px">
        <Footer />
      </LazySection>
    </div>
  );
}
