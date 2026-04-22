import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { HeroPreviewCards } from './HeroPreviewCards';
import { cn } from '@/lib/utils';

type Audience = 'therapist' | 'client';

interface Props {
  audience: Audience;
  onAudienceChange: (a: Audience) => void;
}

export function EditorialHero({ audience, onAudienceChange }: Props) {
  const { t } = useTranslation('landing');
  const isClient = audience === 'client';
  const accent = isClient ? 'text-secondary' : 'text-primary';
  const accentBg = isClient ? 'bg-secondary' : 'bg-primary';
  const accentGlow = isClient ? 'shadow-glow-blue' : 'shadow-glow-green';

  return (
    <section
      className="relative overflow-hidden px-6 md:px-12 pt-24 pb-16 md:pt-32 md:pb-20 bg-background"
    >
      {/* Radial accent glow */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isClient
            ? 'radial-gradient(ellipse 60% 50% at 70% 30%, rgba(101,168,255,0.16) 0%, transparent 65%), radial-gradient(ellipse 50% 60% at 15% 85%, rgba(101,168,255,0.08) 0%, transparent 70%)'
            : 'radial-gradient(ellipse 60% 50% at 70% 30%, rgba(61,255,160,0.18) 0%, transparent 65%), radial-gradient(ellipse 50% 60% at 15% 85%, rgba(61,255,160,0.08) 0%, transparent 70%)',
        }}
      />

      <div className="max-w-[1200px] mx-auto relative">
        <div className="max-w-[560px] relative z-10">
          {/* OS tagline */}
          <p
            className={cn(
              'font-display italic text-[14px] md:text-[15px] uppercase tracking-[0.18em] mb-6 ll-fade-up',
              accent,
            )}
            style={{ animationDelay: '0.1s', opacity: 0.85 }}
          >
            {t('hero.osTagline', 'The OS for modern mental healthcare')}
          </p>

          {/* Audience toggle */}
          <div
            className="inline-flex items-center p-1 rounded-pill mb-8 ll-fade-up bg-white/[0.04] border border-white/[0.08] backdrop-blur-sm"
            style={{ animationDelay: '0.15s' }}
            role="tablist"
            aria-label="Choose audience"
          >
            <button
              onClick={() => onAudienceChange('therapist')}
              role="tab"
              aria-pressed={audience === 'therapist'}
              aria-selected={audience === 'therapist'}
              className={cn(
                'h-11 px-6 rounded-pill text-[14px] md:text-[15px] font-display font-semibold tracking-tight transition-all duration-200',
                audience === 'therapist'
                  ? 'bg-primary text-primary-foreground shadow-glow-green'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {t('hero.toggleTherapist', "I'm a therapist")}
            </button>
            <button
              onClick={() => onAudienceChange('client')}
              role="tab"
              aria-pressed={audience === 'client'}
              aria-selected={audience === 'client'}
              className={cn(
                'h-11 px-6 rounded-pill text-[14px] md:text-[15px] font-display font-semibold tracking-tight transition-all duration-200',
                audience === 'client'
                  ? 'bg-secondary text-secondary-foreground shadow-glow-blue'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {t('hero.toggleClient', "I'm a client")}
            </button>
          </div>

          {/* Headline */}
          {isClient ? (
            <h1
              className="font-display font-semibold text-[44px] md:text-[60px] lg:text-[68px] leading-[1.05] mb-6 ll-fade-up text-foreground tracking-tight"
              style={{ animationDelay: '0.2s' }}
            >
              {t('clientHero.headlineA', "You don't have to")}
              <br />
              <span className="text-secondary italic">
                {t('clientHero.headlineEm', 'wait')}
              </span>{' '}
              {t('clientHero.headlineB', 'until next week')}
            </h1>
          ) : (
            <h1
              className="font-display font-semibold text-[44px] md:text-[60px] lg:text-[68px] leading-[1.05] mb-6 ll-fade-up text-foreground tracking-tight"
              style={{ animationDelay: '0.2s' }}
            >
              {t('hero.editorialHeadlineA', "Therapy doesn't")}
              <br />
              <span className="text-primary italic">{t('hero.editorialHeadlineEm', 'stop')}</span>{' '}
              {t('hero.editorialHeadlineB', 'when the session ends')}
            </h1>
          )}

          {/* Sub */}
          <p
            className="text-[16px] md:text-[18px] leading-[1.7] max-w-[460px] mb-9 ll-fade-up text-muted-foreground"
            style={{ animationDelay: '0.35s' }}
          >
            {isClient
              ? t(
                  'clientHero.sub',
                  'Theralink is a gentle space to check in, reflect and feel supported between sessions — whether or not you have a therapist right now.',
                )
              : t(
                  'hero.editorialSub',
                  "Theralink keeps clients supported between sessions — and gives therapists everything they need to walk in already knowing.",
                )}
          </p>

          {/* CTA */}
          <div
            className="ll-fade-up mb-3.5 flex flex-col items-start gap-3"
            style={{ animationDelay: '0.45s' }}
            id="hero-cta"
          >
            {isClient ? (
              <Button asChild size="lg" variant="secondary">
                <Link to="/questionnaire">{t('clientHero.cta', 'Get started →')}</Link>
              </Button>
            ) : (
              <>
                <Button asChild size="lg" variant="hero">
                  <Link to="/auth">{t('hero.editorialCtaPrimary', 'Start using Theralink →')}</Link>
                </Button>
                <Link
                  to="/auth?mode=signin"
                  className="text-[13px] text-muted-foreground underline-offset-4 hover:underline hover:text-foreground transition-colors"
                >
                  {t('hero.editorialCtaSignIn', 'Already have an account? Sign in')}
                </Link>
              </>
            )}
          </div>

          <p
            className="text-[12px] text-muted-foreground ll-fade-up"
            style={{ animationDelay: '0.55s' }}
          >
            {t('hero.editorialTrust', 'Free to start · No credit card · UK-based platform')}
          </p>

          {/* Mobile preview */}
          <HeroPreviewCards variant="stacked" audience={audience} />
        </div>

        {/* Desktop floating preview */}
        <HeroPreviewCards variant="floating" audience={audience} />
      </div>
    </section>
  );
}
