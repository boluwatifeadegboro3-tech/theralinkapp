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

  return (
    <section
      className="relative overflow-hidden px-6 md:px-12 pt-24 pb-16 md:pt-32 md:pb-20"
      style={{
        background:
          'radial-gradient(ellipse 60% 50% at 70% 40%, rgba(74,124,106,0.08) 0%, transparent 70%), radial-gradient(ellipse 40% 60% at 20% 80%, rgba(196,98,58,0.06) 0%, transparent 70%)',
      }}
    >
      <div className="max-w-[1200px] mx-auto relative">
        <div className="max-w-[560px] relative z-10">
          {/* OS tagline */}
          <p
            className="font-display italic text-[16px] md:text-[17px] mb-6 ll-fade-up"
            style={{ color: 'var(--ll-ink-light)', animationDelay: '0.1s' }}
          >
            {t('hero.osTagline', 'The OS for modern mental healthcare')}
          </p>

          {/* Audience toggle — prominent segmented pill */}
          <div
            className="inline-flex items-center p-1 rounded-full mb-8 ll-fade-up bg-white"
            style={{
              border: '1px solid var(--ll-sage)',
              animationDelay: '0.15s',
            }}
            role="tablist"
            aria-label="Choose audience"
          >
            <button
              onClick={() => onAudienceChange('therapist')}
              role="tab"
              aria-pressed={audience === 'therapist'}
              aria-selected={audience === 'therapist'}
              className="h-12 px-7 rounded-full text-[15px] md:text-[16px] font-medium tracking-tight transition-all duration-200"
              style={{
                background: audience === 'therapist' ? 'var(--ll-sage)' : 'transparent',
                color: audience === 'therapist' ? '#fff' : 'var(--ll-ink-muted)',
                boxShadow: audience === 'therapist' ? '0 2px 8px rgba(74,124,106,0.25)' : 'none',
              }}
            >
              {t('hero.toggleTherapist', "I'm a therapist")}
            </button>
            <button
              onClick={() => onAudienceChange('client')}
              role="tab"
              aria-pressed={audience === 'client'}
              aria-selected={audience === 'client'}
              className="h-12 px-7 rounded-full text-[15px] md:text-[16px] font-medium tracking-tight transition-all duration-200"
              style={{
                background: audience === 'client' ? 'var(--ll-sage)' : 'transparent',
                color: audience === 'client' ? '#fff' : 'var(--ll-ink-muted)',
                boxShadow: audience === 'client' ? '0 2px 8px rgba(74,124,106,0.25)' : 'none',
              }}
            >
              {t('hero.toggleClient', "I'm a client")}
            </button>
          </div>

          {/* Headline */}
          {audience === 'client' ? (
            <h1
              className="font-display text-[44px] md:text-[60px] lg:text-[68px] leading-[1.05] mb-6 ll-fade-up"
              style={{ color: 'var(--ll-ink)', animationDelay: '0.2s' }}
            >
              {t('clientHero.headlineA', "You don't have to")}
              <br />
              <em style={{ color: 'var(--ll-sage)' }}>
                {t('clientHero.headlineEm', 'wait')}
              </em>{' '}
              {t('clientHero.headlineB', 'until next week')}
            </h1>
          ) : (
            <h1
              className="font-display text-[44px] md:text-[60px] lg:text-[68px] leading-[1.05] mb-6 ll-fade-up"
              style={{ color: 'var(--ll-ink)', animationDelay: '0.2s' }}
            >
              {t('hero.editorialHeadlineA', "Therapy doesn't")}
              <br />
              <em>{t('hero.editorialHeadlineEm', 'stop')}</em>{' '}
              {t('hero.editorialHeadlineB', 'when the session ends')}
            </h1>
          )}

          {/* Sub */}
          <p
            className="text-[17px] md:text-[18px] leading-[1.7] max-w-[460px] mb-9 ll-fade-up font-light"
            style={{ color: 'var(--ll-ink-light)', animationDelay: '0.35s' }}
          >
            {audience === 'client'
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
            {audience === 'therapist' ? (
              <>
                <Button
                  asChild
                  className="h-12 rounded-full px-7 text-[14px] font-medium hover:-translate-y-0.5 transition-all"
                  style={{ background: 'var(--ll-ink)', color: '#fff' }}
                >
                  <Link to="/auth">
                    {t('hero.editorialCtaPrimary', 'Start using Theralink →')}
                  </Link>
                </Button>
                <Link
                  to="/auth?mode=signin"
                  className="text-[13px] underline-offset-4 hover:underline"
                  style={{ color: 'var(--ll-ink-muted)' }}
                >
                  {t('hero.editorialCtaSignIn', 'Already have an account? Sign in')}
                </Link>
              </>
            ) : (
              <Button
                asChild
                className="h-12 rounded-full px-7 text-[14px] font-medium hover:-translate-y-0.5 transition-all"
                style={{ background: 'var(--ll-ink)', color: '#fff' }}
              >
                <Link to="/questionnaire">
                  {t('clientHero.cta', 'Get started →')}
                </Link>
              </Button>
            )}
          </div>

          <p
            className="text-[12px] ll-fade-up"
            style={{ color: 'var(--ll-ink-muted)', animationDelay: '0.55s' }}
          >
            {t(
              'hero.editorialTrust',
              'Free to start · No credit card · UK-based platform',
            )}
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
