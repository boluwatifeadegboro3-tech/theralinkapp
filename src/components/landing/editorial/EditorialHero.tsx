import { useEffect, useRef } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Lock, Check } from 'lucide-react';

import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { HeroPreviewCards } from './HeroPreviewCards';
import { tapStyle, tapScaleClass } from '../microInteractions';
import { loadGsap, prefersReducedMotion } from '../gsapClient';
import forestImage from '@/assets/landing-forest.webp';

type Audience = 'therapist' | 'client';

interface Props {
  audience: Audience;
  onAudienceChange: (a: Audience) => void;
}

export function EditorialHero({ audience, onAudienceChange }: Props) {
  const { t } = useTranslation('landing');
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  // Subtle background parallax as the hero scrolls past — transform-only
  // (translateY), never layout-triggering, and skipped entirely under
  // reduced motion rather than just made faster.
  useEffect(() => {
    const section = sectionRef.current;
    const bg = bgRef.current;
    if (!section || !bg || prefersReducedMotion()) return;

    let cancelled = false;
    let scrollTrigger: { kill: () => void } | undefined;

    loadGsap().then(({ gsap }) => {
      if (cancelled || !section || !bg) return;
      const tween = gsap.fromTo(
        bg,
        { y: -24 },
        {
          y: 24,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
      scrollTrigger = tween.scrollTrigger ?? undefined;
    });

    return () => {
      cancelled = true;
      scrollTrigger?.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden px-6 md:px-12 pt-10 pb-16 md:pt-16 md:pb-28 min-h-[calc(100dvh-4rem)] lg:min-h-0 flex flex-col justify-center"
    >
      <div
        ref={bgRef}
        aria-hidden="true"
        className="absolute inset-y-[-24px] right-0 -z-10 hidden lg:block w-[58%]"
        style={{
          WebkitMaskImage: 'linear-gradient(to right, transparent 0%, #000 38%)',
          maskImage: 'linear-gradient(to right, transparent 0%, #000 38%)',
        }}
      >
        <img
          src={forestImage}
          alt=""
          width={1280}
          height={1024}
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover opacity-90"
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, var(--ll-cream) 0%, transparent 22%)' }} />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 70% 40%, rgba(74,124,106,0.08) 0%, transparent 70%)',
        }}
      />
      <div className="w-full max-w-[1200px] mx-auto lg:flex lg:items-center lg:justify-between lg:gap-8 xl:gap-16">
        <div className="max-w-[620px] lg:flex-1 lg:min-w-0">
          {/* Section heading */}
          <p
            className="text-[13px] md:text-[14px] font-medium tracking-tight mb-3 ll-fade-up text-center md:text-left"
            style={{ color: 'var(--ll-ink-light)', animationDelay: '0.1s' }}
          >
            {t('editorialHero.sectionHeading')}
          </p>



          {/* Audience toggle */}
          <div
            className="grid h-14 md:h-16 grid-cols-2 gap-1 overflow-hidden p-1 rounded-full mb-7 ll-fade-up bg-card w-full"
            style={{
              border: '1px solid var(--ll-sage)',
              animationDelay: '0.15s',
            }}
            role="tablist"
            aria-label={t('editorialHero.audienceAriaLabel')}
          >
            <button
              onClick={() => onAudienceChange('therapist')}
              role="tab"
              aria-pressed={audience === 'therapist'}
              aria-selected={audience === 'therapist'}
              className={`h-full min-h-0 min-w-0 w-full overflow-hidden px-2 md:px-4 py-2 rounded-full text-[14px] md:text-[15px] font-medium tracking-tight transition-colors cursor-pointer hover:opacity-90 leading-[1.15] appearance-none ${tapScaleClass}`}
              style={{
                background: audience === 'therapist' ? 'var(--ll-sage)' : 'transparent',
                color: audience === 'therapist' ? '#fff' : 'var(--ll-ink-muted)',
                boxShadow: audience === 'therapist' ? '0 2px 8px rgba(74,124,106,0.25)' : 'none',
                ...tapStyle,
              }}
            >
              {t('editorialHero.audienceTherapist')}
            </button>
            <button
              onClick={() => onAudienceChange('client')}
              role="tab"
              aria-pressed={audience === 'client'}
              aria-selected={audience === 'client'}
              className={`h-full min-h-0 min-w-0 w-full overflow-hidden px-2 md:px-4 py-2 rounded-full text-[14px] md:text-[15px] font-medium tracking-tight transition-colors cursor-pointer hover:opacity-90 leading-[1.15] appearance-none ${tapScaleClass}`}
              style={{
                background: audience === 'client' ? 'var(--ll-sage)' : 'transparent',
                color: audience === 'client' ? '#fff' : 'var(--ll-ink-muted)',
                boxShadow: audience === 'client' ? '0 2px 8px rgba(74,124,106,0.25)' : 'none',
                ...tapStyle,
              }}
            >
              {t('editorialHero.audienceClient')}
            </button>
          </div>

          {/* Headline */}
          {audience === 'client' ? (
            <h1
              className="font-display text-[40px] md:text-[58px] lg:text-[64px] leading-[1.05] mb-5 ll-fade-up"
              style={{ color: 'var(--ll-ink)', animationDelay: '0.2s' }}
            >
              <Trans
                t={t}
                i18nKey="editorialHero.headlineClient"
                components={{ 1: <span style={{ color: 'var(--ll-sage)' }} /> }}
              />
            </h1>
          ) : (
            <h1
              className="font-display text-[36px] md:text-[50px] lg:text-[56px] leading-[1.1] mb-5 ll-fade-up"
              style={{ color: 'var(--ll-ink)', animationDelay: '0.2s' }}
            >
              <Trans
                t={t}
                i18nKey="editorialHero.headlineTherapist"
                components={{
                  1: <span style={{ color: 'var(--ll-sage)' }} />,
                  2: <span style={{ color: 'var(--ll-sage)' }} />,
                  3: <span style={{ color: 'var(--ll-sage)' }} />,
                }}
              />
            </h1>
          )}

          {/* Subline */}
          <p
            className="text-[18px] md:text-[20px] leading-[1.6] max-w-[520px] mb-9 md:mb-10 ll-fade-up"
            style={{ color: 'var(--ll-ink)', animationDelay: '0.3s' }}
          >
            {audience === 'client'
              ? t('editorialHero.sublineClient')
              : t('editorialHero.sublineTherapist')}
          </p>



          {/* CTA */}
          <div
            className="ll-fade-up mt-2 flex flex-col items-start gap-4"
            style={{ animationDelay: '0.45s' }}
            id="hero-cta"
          >
            <Button asChild className={`mb-1 h-12 rounded-full px-7 text-[14px] font-medium hover:-translate-y-0.5 transition-all bg-forest text-forest-foreground hover:bg-forest/90 shadow-[0_8px_24px_-10px_hsl(var(--forest)/0.6)] ${tapScaleClass}`} style={tapStyle}>
              <Link
                to="/auth?mode=signup"
                onClick={() => {
                  try {
                    if (audience === 'therapist') {
                      localStorage.setItem('theralink_role_intent', 'therapist');
                    } else {
                      localStorage.setItem('theralink_role_intent', 'client');
                    }
                  } catch { /* Role intent is optional when storage is unavailable. */ }
                }}
              >
                {audience === 'therapist' ? t('editorialHero.ctaTherapist') : t('editorialHero.ctaClient')}
              </Link>
            </Button>
          </div>

          <div
            className="ll-fade-up mt-6 max-w-[520px] border-t pt-5"
            style={{ borderColor: 'var(--ll-border)', animationDelay: '0.55s' }}
          >
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-[13px]" style={{ color: 'var(--ll-ink-light)' }}>
              {audience === 'client' && (
                <Link to="/therapists" className="font-medium underline-offset-4 hover:underline" style={{ color: 'var(--ll-sage)' }}>
                  {t('editorialHero.findProfessionalSupport')}
                </Link>
              )}
              <Link to="/auth?mode=signin" className="underline-offset-4 hover:underline">
                {t('editorialHero.signInToAccount')}
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12px]" style={{ color: 'var(--ll-ink-muted)' }}>
              <span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" aria-hidden="true" />{t('editorialHero.trustPrivate')}</span>
              <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5" aria-hidden="true" />{t('editorialHero.trustFree')}</span>
              <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5" aria-hidden="true" />{t('editorialHero.trustAvailable')}</span>
            </div>
          </div>

        </div>

        {/* Desktop floating preview */}
        <HeroPreviewCards variant="floating" audience={audience} />
      </div>
    </section>
  );
}
